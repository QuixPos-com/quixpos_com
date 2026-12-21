import type { Disposable, ThreeModule } from './types'

/** Three.js layer for 3D objects that remain crisp/unblurred in screen focus mode */
export const FOCUS_SHARP_LAYER = 1

export function markFocusSharp(
  obj: InstanceType<ThreeModule['Object3D']>,
): void {
  obj.traverse((child) => {
    child.layers.enable(FOCUS_SHARP_LAYER)
  })
}

export interface FocusBlurPass extends Disposable {
  setSize: (width: number, height: number, pixelRatio: number) => void
  /**
   * Renders the scene with selective blur (`blurAmount` in 0..1).
   * When `blurAmount <= 0.001`, renders directly with zero overhead.
   */
  render: (blurAmount: number) => void
  /**
   * Pre-compiles the tiny blur quad shaders so the first focus transition
   * doesn't stall on shader compilation.
   */
  warmUp: () => void
}

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const BLUR_H_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uTexelSize;
  uniform float uRadius;
  varying vec2 vUv;

  void main() {
    vec2 stepX = vec2(uTexelSize.x * uRadius, 0.0);
    vec4 sum = texture2D(tDiffuse, vUv) * 0.227027;
    sum += texture2D(tDiffuse, vUv + stepX * 1.0) * 0.1945946;
    sum += texture2D(tDiffuse, vUv - stepX * 1.0) * 0.1945946;
    sum += texture2D(tDiffuse, vUv + stepX * 2.0) * 0.1216216;
    sum += texture2D(tDiffuse, vUv - stepX * 2.0) * 0.1216216;
    sum += texture2D(tDiffuse, vUv + stepX * 3.0) * 0.054054;
    sum += texture2D(tDiffuse, vUv - stepX * 3.0) * 0.054054;
    sum += texture2D(tDiffuse, vUv + stepX * 4.0) * 0.016216;
    sum += texture2D(tDiffuse, vUv - stepX * 4.0) * 0.016216;
    gl_FragColor = sum;
  }
`

const BLUR_V_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uTexelSize;
  uniform float uRadius;
  uniform float uBrightness;
  varying vec2 vUv;

  void main() {
    vec2 stepY = vec2(0.0, uTexelSize.y * uRadius);
    vec4 sum = texture2D(tDiffuse, vUv) * 0.227027;
    sum += texture2D(tDiffuse, vUv + stepY * 1.0) * 0.1945946;
    sum += texture2D(tDiffuse, vUv - stepY * 1.0) * 0.1945946;
    sum += texture2D(tDiffuse, vUv + stepY * 2.0) * 0.1216216;
    sum += texture2D(tDiffuse, vUv - stepY * 2.0) * 0.1216216;
    sum += texture2D(tDiffuse, vUv + stepY * 3.0) * 0.054054;
    sum += texture2D(tDiffuse, vUv - stepY * 3.0) * 0.054054;
    sum += texture2D(tDiffuse, vUv + stepY * 4.0) * 0.016216;
    sum += texture2D(tDiffuse, vUv - stepY * 4.0) * 0.016216;
    // Source is the already sRGB-encoded drawing buffer -> no colorspace conversion here
    gl_FragColor = vec4(sum.rgb * uBrightness, sum.a);
  }
`

export function createFocusBlurPass(
  THREE: ThreeModule,
  renderer: InstanceType<ThreeModule['WebGLRenderer']>,
  scene: InstanceType<ThreeModule['Scene']>,
  camera: InstanceType<ThreeModule['PerspectiveCamera']>,
  initialWidth: number,
  initialHeight: number,
  _initialPixelRatio: number,
): FocusBlurPass {
  // Performance design:
  // The scene is rendered ONCE, straight into the (antialiased) drawing buffer with the
  // exact same shader programs as the normal un-blurred path. The drawing buffer is then
  // copied into a texture, blurred at half resolution and written back. Because the depth
  // buffer of that first render is left intact, the crisp layer can be drawn on top with
  // correct occlusion without an extra full-scene depth pre-pass.
  //
  // Previously the scene was rendered into an offscreen render target, which forces three.js
  // to build a *second* shader variant for every material (linear vs sRGB output) on the
  // first focus click -> multi-second freeze, plus an extra full-scene depth pass per frame.
  const hasAlpha = renderer.getContext().getContextAttributes()?.alpha !== false
  const bufferSize = new THREE.Vector2()

  const createFramebufferTex = (w: number, h: number) => {
    const tex = new THREE.FramebufferTexture(w, h)
    tex.format = hasAlpha ? THREE.RGBAFormat : THREE.RGBFormat
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    return tex
  }

  renderer.getDrawingBufferSize(bufferSize)
  let fbW = Math.max(1, bufferSize.x)
  let fbH = Math.max(1, bufferSize.y)
  let frameTex = createFramebufferTex(fbW, fbH)

  const blurRT = new THREE.WebGLRenderTarget(
    Math.max(1, Math.round(fbW * 0.5)),
    Math.max(1, Math.round(fbH * 0.5)),
    {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: false,
    },
  )

  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadGeo = new THREE.PlaneGeometry(2, 2)

  const texelSize = new THREE.Vector2(
    1 / Math.max(1, initialWidth),
    1 / Math.max(1, initialHeight),
  )

  const blurMatH = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: frameTex },
      uTexelSize: { value: texelSize },
      uRadius: { value: 1.5 },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: BLUR_H_FRAG,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    toneMapped: false,
  })

  const blurMatV = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: blurRT.texture },
      uTexelSize: { value: texelSize },
      uRadius: { value: 1.5 },
      uBrightness: { value: 0.92 },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: BLUR_V_FRAG,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    toneMapped: false,
  })

  const quadMeshH = new THREE.Mesh(quadGeo, blurMatH)
  quadMeshH.frustumCulled = false
  const quadSceneH = new THREE.Scene()
  quadSceneH.add(quadMeshH)

  const quadMeshV = new THREE.Mesh(quadGeo, blurMatV)
  quadMeshV.frustumCulled = false
  const quadSceneV = new THREE.Scene()
  quadSceneV.add(quadMeshV)

  const setSize = (width: number, height: number, _pixelRatio: number) => {
    renderer.getDrawingBufferSize(bufferSize)
    const w = Math.max(1, bufferSize.x)
    const h = Math.max(1, bufferSize.y)
    if (w !== fbW || h !== fbH) {
      fbW = w
      fbH = h
      // FramebufferTexture storage is immutable -> recreate on resize
      frameTex.dispose()
      frameTex = createFramebufferTex(w, h)
      blurMatH.uniforms.tDiffuse.value = frameTex
      blurRT.setSize(Math.max(1, Math.round(w * 0.5)), Math.max(1, Math.round(h * 0.5)))
    }
    texelSize.set(1 / Math.max(1, width), 1 / Math.max(1, height))
  }

  const render = (blurAmount: number) => {
    camera.layers.set(0)
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
    if (blurAmount <= 0.001) return

    const radius = 1.65 * blurAmount
    // Blur operates on sRGB-encoded pixels now: convert the old linear-space dimming factor
    const brightness = Math.pow(1 - 0.08 * blurAmount, 1 / 2.2)
    blurMatH.uniforms.uRadius.value = radius
    blurMatV.uniforms.uRadius.value = radius
    blurMatV.uniforms.uBrightness.value = brightness

    const prevBg = scene.background
    const prevAutoClear = renderer.autoClear
    const prevShadowAuto = renderer.shadowMap.autoUpdate

    // 1. Grab the freshly rendered (MSAA-resolved) frame
    renderer.copyFramebufferToTexture(frameTex)

    // 2. Horizontal blur at half resolution -> blurRT
    renderer.setRenderTarget(blurRT)
    renderer.render(quadSceneH, quadCamera)

    // 3. Vertical blur + dimming back onto the screen, keeping the scene depth buffer
    renderer.setRenderTarget(null)
    renderer.autoClear = false
    renderer.render(quadSceneV, quadCamera)

    // 4. Crisp overlay pass (printers, monitor buttons, labels, iframe cutouts) depth-tested
    //    against the depth left over from step 0
    renderer.shadowMap.autoUpdate = false
    scene.background = null
    camera.layers.set(FOCUS_SHARP_LAYER)
    renderer.render(scene, camera)

    // Restore state
    camera.layers.set(0)
    scene.background = prevBg
    renderer.autoClear = prevAutoClear
    renderer.shadowMap.autoUpdate = prevShadowAuto
  }

  const warmUp = () => {
    const prevTarget = renderer.getRenderTarget()
    renderer.setRenderTarget(blurRT)
    renderer.compile(quadSceneH, quadCamera)
    renderer.setRenderTarget(null)
    renderer.compile(quadSceneV, quadCamera)
    renderer.setRenderTarget(prevTarget)
  }

  const dispose = () => {
    frameTex.dispose()
    blurRT.dispose()
    quadGeo.dispose()
    blurMatH.dispose()
    blurMatV.dispose()
  }

  return {
    setSize,
    render,
    warmUp,
    dispose,
  }
}
