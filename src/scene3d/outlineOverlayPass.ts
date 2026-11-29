import type { Disposable, ThreeModule } from './types'

/** Dedicated Three.js layer used temporarily while rendering the hovered-hardware silhouette mask */
const OUTLINE_MASK_LAYER = 2

export interface OutlineOverlayPass extends Disposable {
  setSize: (width: number, height: number, pixelRatio: number) => void
  /**
   * Renders a crisp screen-space silhouette outline around `targets` on top of
   * the current framebuffer while preserving transparent screen cutout regions.
   */
  render: (
    targets: ReadonlyArray<InstanceType<ThreeModule['Object3D']>>,
    opacity: number,
  ) => void
}

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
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
    float inside = smoothstep(0.25, 0.85, center);
    if (inside >= 0.995) discard;

    float core = 0.0;
    float halo = 0.0;

    vec2 rMid = uTexelSize * 1.35;
    vec2 rCore = uTexelSize * 2.8;
    vec2 rHalo = uTexelSize * 5.6;

    const float PI = 3.14159265;
    for (int i = 0; i < 4; i++) {
      float a = float(i) * (PI * 0.5);
      vec2 d = vec2(cos(a), sin(a));
      core = max(core, texture2D(tMask, vUv + d * rMid).r);
    }

    for (int i = 0; i < 8; i++) {
      float a1 = float(i) * (PI * 0.25);
      vec2 d1 = vec2(cos(a1), sin(a1));
      core = max(core, texture2D(tMask, vUv + d1 * rCore).r);

      float a2 = a1 + (PI * 0.125);
      vec2 d2 = vec2(cos(a2), sin(a2));
      halo = max(halo, texture2D(tMask, vUv + d2 * rHalo).r);
    }

    float alpha = max(core * 0.96, halo * 0.42) * (1.0 - inside) * uOpacity;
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

export function createOutlineOverlayPass(
  THREE: ThreeModule,
  renderer: InstanceType<ThreeModule['WebGLRenderer']>,
  scene: InstanceType<ThreeModule['Scene']>,
  camera: InstanceType<ThreeModule['PerspectiveCamera']>,
  initialWidth: number,
  initialHeight: number,
  initialPixelRatio: number,
): OutlineOverlayPass {
  const rtW = Math.max(1, Math.round(initialWidth * initialPixelRatio))
  const rtH = Math.max(1, Math.round(initialHeight * initialPixelRatio))

  const maskRT = new THREE.WebGLRenderTarget(rtW, rtH, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    depthBuffer: true,
  })

  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadGeo = new THREE.PlaneGeometry(2, 2)
  const texelSize = new THREE.Vector2(
    1 / Math.max(1, initialWidth),
    1 / Math.max(1, initialHeight),
  )

  const outlineMat = new THREE.ShaderMaterial({
    uniforms: {
      tMask: { value: maskRT.texture },
      uTexelSize: { value: texelSize },
      uColor: { value: new THREE.Color('#2ee6c5') },
      uOpacity: { value: 0 },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: OUTLINE_FRAG,
    transparent: true,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
  })

  const quadMesh = new THREE.Mesh(quadGeo, outlineMat)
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

  const setSize = (width: number, height: number, pixelRatio: number) => {
    const w = Math.max(1, Math.round(width * pixelRatio))
    const h = Math.max(1, Math.round(height * pixelRatio))
    maskRT.setSize(w, h)
    texelSize.set(1 / Math.max(1, width), 1 / Math.max(1, height))
  }

  const render = (
    targets: ReadonlyArray<InstanceType<ThreeModule['Object3D']>>,
    opacity: number,
  ) => {
    if (opacity <= 0.001 || targets.length === 0) return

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

    // Depth pre-pass so objects in front (e.g. tabletop, loupes) occlude hidden parts of the outline
    camera.layers.set(0)
    scene.overrideMaterial = depthOnlyMat
    renderer.render(scene, camera)

    // Render target silhouette into maskRT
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
    dispose,
  }
}
