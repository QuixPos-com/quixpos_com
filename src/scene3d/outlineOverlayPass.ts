import type { Disposable, ThreeModule } from './types'

/** Dedicated Three.js layer used temporarily while rendering the hovered-hardware silhouette mask */
const OUTLINE_MASK_LAYER = 2

/** Lightweight structural meshes (table, devices, loupes) that can occlude hardware outlines */
export const OUTLINE_OCCLUDER_LAYER = 3

export function markOutlineOccluder(
  obj: InstanceType<ThreeModule['Object3D']>,
): void {
  obj.traverse((child) => {
    child.layers.enable(OUTLINE_OCCLUDER_LAYER)
  })
}

export interface OutlineOverlayPass extends Disposable {
  setSize: (width: number, height: number, pixelRatio: number) => void
  /**
   * Renders a fast, scissored screen-space silhouette outline around `targets`
   * on top of the current framebuffer while preserving transparent screen cutouts.
   */
  render: (
    targets: ReadonlyArray<InstanceType<ThreeModule['Object3D']>>,
    opacity: number,
  ) => void
  /** Pre-compiles mask/outline shader variants so the first loupe hover doesn't stall */
  warmUp: () => void
}

const SUBQUAD_VERT = /* glsl */ `
  uniform vec4 uBoundsNdc;
  varying vec2 vUv;
  void main() {
    vec2 ndc = mix(uBoundsNdc.xy, uBoundsNdc.zw, uv);
    vUv = ndc * 0.5 + 0.5;
    gl_Position = vec4(ndc, 0.0, 1.0);
  }
`

const OUTLINE_FRAG = /* glsl */ `
  uniform sampler2D tMask;
  uniform vec2 uTexelSize;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float center = texture2D(tMask, vUv).r;
    float inside = smoothstep(0.25, 0.82, center);
    if (inside >= 0.995) discard;

    vec2 rCore = uTexelSize * 2.6;
    vec2 rDiag = rCore * 0.70710678;
    vec2 rHalo = uTexelSize * 5.0;

    float core = max(
      max(
        texture2D(tMask, vUv + vec2( rCore.x, 0.0)).r,
        texture2D(tMask, vUv + vec2(-rCore.x, 0.0)).r
      ),
      max(
        texture2D(tMask, vUv + vec2(0.0,  rCore.y)).r,
        texture2D(tMask, vUv + vec2(0.0, -rCore.y)).r
      )
    );
    core = max(
      core,
      max(
        max(
          texture2D(tMask, vUv + vec2( rDiag.x,  rDiag.y)).r,
          texture2D(tMask, vUv + vec2(-rDiag.x,  rDiag.y)).r
        ),
        max(
          texture2D(tMask, vUv + vec2( rDiag.x, -rDiag.y)).r,
          texture2D(tMask, vUv + vec2(-rDiag.x, -rDiag.y)).r
        )
      )
    );

    float halo = max(
      max(
        texture2D(tMask, vUv + vec2( rHalo.x, 0.0)).r,
        texture2D(tMask, vUv + vec2(-rHalo.x, 0.0)).r
      ),
      max(
        texture2D(tMask, vUv + vec2(0.0,  rHalo.y)).r,
        texture2D(tMask, vUv + vec2(0.0, -rHalo.y)).r
      )
    );

    float alpha = max(core * 0.96, halo * 0.4) * (1.0 - inside) * uOpacity;
    if (alpha <= 0.002) discard;

    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`

function enableLayerVisible(
  obj: InstanceType<ThreeModule['Object3D']>,
  layer: number,
): void {
  if (!obj.visible) return
  obj.layers.enable(layer)
  for (const child of obj.children) {
    enableLayerVisible(child, layer)
  }
}

function disableLayerAll(
  obj: InstanceType<ThreeModule['Object3D']>,
  layer: number,
): void {
  obj.layers.disable(layer)
  for (const child of obj.children) {
    disableLayerAll(child, layer)
  }
}

const MAX_MASK_WIDTH = 960

function computeMaskDims(cssWidth: number, cssHeight: number) {
  const safeW = Math.max(1, cssWidth)
  const safeH = Math.max(1, cssHeight)
  const scale = Math.min(0.5, MAX_MASK_WIDTH / safeW)
  return {
    w: Math.max(1, Math.round(safeW * scale)),
    h: Math.max(1, Math.round(safeH * scale)),
  }
}

export function createOutlineOverlayPass(
  THREE: ThreeModule,
  renderer: InstanceType<ThreeModule['WebGLRenderer']>,
  scene: InstanceType<ThreeModule['Scene']>,
  camera: InstanceType<ThreeModule['PerspectiveCamera']>,
  initialWidth: number,
  initialHeight: number,
  _initialPixelRatio: number,
): OutlineOverlayPass {
  let cssWidth = Math.max(1, initialWidth)
  let cssHeight = Math.max(1, initialHeight)
  const initDims = computeMaskDims(cssWidth, cssHeight)

  const maskRT = new THREE.WebGLRenderTarget(initDims.w, initDims.h, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    depthBuffer: true,
  })

  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadGeo = new THREE.PlaneGeometry(2, 2)
  const texelSize = new THREE.Vector2(1 / cssWidth, 1 / cssHeight)
  const boundsNdc = new THREE.Vector4(-1, -1, 1, 1)

  const outlineMat = new THREE.ShaderMaterial({
    uniforms: {
      tMask: { value: maskRT.texture },
      uTexelSize: { value: texelSize },
      uBoundsNdc: { value: boundsNdc },
      uColor: { value: new THREE.Color('#2ee6c5') },
      uOpacity: { value: 0 },
    },
    vertexShader: SUBQUAD_VERT,
    fragmentShader: OUTLINE_FRAG,
    transparent: true,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
  })

  const quadMesh = new THREE.Mesh(quadGeo, outlineMat)
  quadMesh.frustumCulled = false
  const quadScene = new THREE.Scene()
  quadScene.add(quadMesh)

  const depthOnlyMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    depthTest: true,
  })

  const maskWhiteMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    fog: false,
    toneMapped: false,
    depthWrite: false,
    depthTest: true,
    depthFunc: THREE.LessEqualDepth,
  })

  const prevClearColor = new THREE.Color()
  const tmpBox = new THREE.Box3()
  const tmpObjBox = new THREE.Box3()
  const tmpCorner = new THREE.Vector3()
  const tmpCamForward = new THREE.Vector3()
  const tmpToCorner = new THREE.Vector3()

  const computeTargetsNdcBounds = (
    targets: ReadonlyArray<InstanceType<ThreeModule['Object3D']>>,
  ): boolean => {
    tmpBox.makeEmpty()
    for (const root of targets) {
      tmpObjBox.setFromObject(root)
      if (!tmpObjBox.isEmpty()) {
        tmpBox.union(tmpObjBox)
      }
    }
    if (tmpBox.isEmpty()) return false

    camera.getWorldDirection(tmpCamForward)
    const camPos = camera.position
    const nearDist = camera.near + 1

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    const { min, max } = tmpBox
    for (let ix = 0; ix < 2; ix++) {
      const cx = ix === 0 ? min.x : max.x
      for (let iy = 0; iy < 2; iy++) {
        const cy = iy === 0 ? min.y : max.y
        for (let iz = 0; iz < 2; iz++) {
          const cz = iz === 0 ? min.z : max.z
          tmpCorner.set(cx, cy, cz)
          tmpToCorner.subVectors(tmpCorner, camPos)
          if (tmpToCorner.dot(tmpCamForward) <= nearDist) {
            boundsNdc.set(-1, -1, 1, 1)
            return true
          }
          tmpCorner.project(camera)
          if (tmpCorner.x < minX) minX = tmpCorner.x
          if (tmpCorner.x > maxX) maxX = tmpCorner.x
          if (tmpCorner.y < minY) minY = tmpCorner.y
          if (tmpCorner.y > maxY) maxY = tmpCorner.y
        }
      }
    }

    const padX = (14 * 2) / cssWidth
    const padY = (14 * 2) / cssHeight
    minX = Math.max(-1, minX - padX)
    minY = Math.max(-1, minY - padY)
    maxX = Math.min(1, maxX + padX)
    maxY = Math.min(1, maxY + padY)
    if (maxX <= minX || maxY <= minY) return false

    boundsNdc.set(minX, minY, maxX, maxY)
    return true
  }

  const setSize = (width: number, height: number, _pixelRatio: number) => {
    cssWidth = Math.max(1, width)
    cssHeight = Math.max(1, height)
    const dims = computeMaskDims(cssWidth, cssHeight)
    maskRT.setSize(dims.w, dims.h)
    texelSize.set(1 / cssWidth, 1 / cssHeight)
  }

  const render = (
    targets: ReadonlyArray<InstanceType<ThreeModule['Object3D']>>,
    opacity: number,
  ) => {
    if (opacity <= 0.001 || targets.length === 0) return
    if (!computeTargetsNdcBounds(targets)) return

    const prevTarget = renderer.getRenderTarget()
    const prevBg = scene.background
    const prevOverride = scene.overrideMaterial
    const prevAutoClear = renderer.autoClear
    const prevShadowAuto = renderer.shadowMap.autoUpdate
    renderer.getClearColor(prevClearColor)
    const prevClearAlpha = renderer.getClearAlpha()
    const prevLayerMask = camera.layers.mask

    renderer.shadowMap.autoUpdate = false
    renderer.autoClear = false
    scene.background = null

    renderer.setRenderTarget(maskRT)
    renderer.setClearColor(0x000000, 0)
    renderer.clear(true, true, false)

    // Lightweight depth pre-pass using only structural occluders (table, devices, loupes)
    camera.layers.set(OUTLINE_OCCLUDER_LAYER)
    scene.overrideMaterial = depthOnlyMat
    renderer.render(scene, camera)

    // Render target silhouette into half-res maskRT
    for (const root of targets) {
      enableLayerVisible(root, OUTLINE_MASK_LAYER)
    }
    camera.layers.set(OUTLINE_MASK_LAYER)
    scene.overrideMaterial = maskWhiteMat
    renderer.render(scene, camera)
    for (const root of targets) {
      disableLayerAll(root, OUTLINE_MASK_LAYER)
    }

    scene.overrideMaterial = prevOverride
    scene.background = prevBg
    camera.layers.mask = prevLayerMask
    renderer.setClearColor(prevClearColor, prevClearAlpha)

    outlineMat.uniforms.uOpacity.value = Math.min(1, Math.max(0, opacity))
    renderer.setRenderTarget(prevTarget)
    renderer.render(quadScene, quadCamera)

    renderer.autoClear = prevAutoClear
    renderer.shadowMap.autoUpdate = prevShadowAuto
  }

  const warmUp = () => {
    const prevTarget = renderer.getRenderTarget()
    const prevBg = scene.background
    const prevOverride = scene.overrideMaterial
    const prevAutoClear = renderer.autoClear
    const prevShadowAuto = renderer.shadowMap.autoUpdate
    const prevNeedsUpdate = renderer.shadowMap.needsUpdate
    const prevLayerMask = camera.layers.mask

    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = false
    scene.background = null
    renderer.setRenderTarget(maskRT)

    // Override-material programs depend on per-object features, so a real (offscreen)
    // render is the only reliable way to build every variant ahead of time.
    camera.layers.set(OUTLINE_OCCLUDER_LAYER)
    scene.overrideMaterial = depthOnlyMat
    renderer.render(scene, camera)
    // Mask pass runs on a light-less layer at runtime; mirror that so the light count
    // (part of the program key) matches.
    const tagged: Array<InstanceType<ThreeModule['Object3D']>> = []
    scene.traverse((obj) => {
      if ((obj as { isLight?: boolean }).isLight) return
      if (!obj.layers.isEnabled(OUTLINE_MASK_LAYER)) {
        obj.layers.enable(OUTLINE_MASK_LAYER)
        tagged.push(obj)
      }
    })
    camera.layers.set(OUTLINE_MASK_LAYER)
    scene.overrideMaterial = maskWhiteMat
    renderer.render(scene, camera)
    for (const obj of tagged) obj.layers.disable(OUTLINE_MASK_LAYER)

    scene.overrideMaterial = prevOverride
    scene.background = prevBg
    camera.layers.mask = prevLayerMask
    renderer.setRenderTarget(null)
    renderer.compile(quadScene, quadCamera)
    renderer.setRenderTarget(prevTarget)
    renderer.autoClear = prevAutoClear
    renderer.shadowMap.autoUpdate = prevShadowAuto
    renderer.shadowMap.needsUpdate = prevNeedsUpdate
  }

  const dispose = () => {
    maskRT.dispose()
    quadGeo.dispose()
    outlineMat.dispose()
    depthOnlyMat.dispose()
    maskWhiteMat.dispose()
  }

  return {
    setSize,
    render,
    warmUp,
    dispose,
  }
}
