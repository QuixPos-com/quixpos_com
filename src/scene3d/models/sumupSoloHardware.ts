import { TABLET_Z, TABLE_TOP_Y } from '../config'
import { FOCUS_SHARP_LAYER, markFocusSharp } from '../focusBlurPass'
import type { Disposable, TabletSpec, ThreeModule } from '../types'

function createRoundedRectShape(
  THREE: ThreeModule,
  w: number,
  h: number,
  r: number,
) {
  const hw = w / 2
  const hh = h / 2
  const cr = Math.min(r, hw, hh)
  const shape = new THREE.Shape()
  shape.moveTo(-hw + cr, -hh)
  shape.lineTo(hw - cr, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr)
  shape.lineTo(hw, hh - cr)
  shape.quadraticCurveTo(hw, hh, hw - cr, hh)
  shape.lineTo(-hw + cr, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr)
  shape.lineTo(-hw, -hh + cr)
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh)
  return shape
}

function createRoundedRectPath(
  THREE: ThreeModule,
  w: number,
  h: number,
  r: number,
) {
  const hw = w / 2
  const hh = h / 2
  const cr = Math.min(r, hw, hh)
  const path = new THREE.Path()
  // Clockwise hole path so outer CCW shape punches cleanly
  path.moveTo(-hw + cr, -hh)
  path.quadraticCurveTo(-hw, -hh, -hw, -hh + cr)
  path.lineTo(-hw, hh - cr)
  path.quadraticCurveTo(-hw, hh, -hw + cr, hh)
  path.lineTo(hw - cr, hh)
  path.quadraticCurveTo(hw, hh, hw, hh - cr)
  path.lineTo(hw, -hh + cr)
  path.quadraticCurveTo(hw, -hh, hw - cr, -hh)
  path.lineTo(-hw + cr, -hh)
  return path
}

export interface BuildSoloHardwareOptions {
  THREE: ThreeModule
  spec: TabletSpec
  screenW: number
  screenH: number
  tabletW: number
  tabletH: number
  centerY: number
  tiltAngle: number
  poweredOn: boolean
  controllablePower: boolean
  touchCapable: boolean
  webglScene: InstanceType<ThreeModule['Scene']>
  disposables: Disposable[]
  shared: {
    bezelMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    powerRimMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    cutoutOnMat: InstanceType<ThreeModule['MeshBasicMaterial']>
    screenOffMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    camDotOnMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    camDotOffMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    powerFaceMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    fullscreenFaceMat: InstanceType<ThreeModule['MeshStandardMaterial']>
    loginFirstOsdTex: InstanceType<ThreeModule['CanvasTexture']>
    camDotGeo: InstanceType<ThreeModule['CircleGeometry']>
    powerBossGeo: InstanceType<ThreeModule['CylinderGeometry']>
    powerBodyGeo: InstanceType<ThreeModule['CylinderGeometry']>
    powerFaceGeo: InstanceType<ThreeModule['CircleGeometry']>
  }
  powerTargets: Array<InstanceType<ThreeModule['Mesh']>>
  fullscreenTargets: Array<InstanceType<ThreeModule['Mesh']>>
  cutoutTargets: Array<InstanceType<ThreeModule['Mesh']>>
  tabletSurfaceMeshes: Array<InstanceType<ThreeModule['Mesh']>>
}

/**
 * Builds an authentic 3D SumUp Solo payment terminal resting in its sculpted
 * matte-white countertop charging cradle (rounded squircle white body, glossy
 * black edge-to-edge glass bezel, top EMV chip card slot, right-edge power key,
 * weighted dock with front lip, non-slip rubber foot, and rear USB-C cable).
 */
export function buildSumUpSoloHardware(opts: BuildSoloHardwareOptions) {
  const {
    THREE,
    spec,
    screenW,
    screenH,
    tabletW,
    tabletH,
    centerY,
    tiltAngle,
    poweredOn,
    controllablePower,
    touchCapable,
    webglScene,
    disposables,
    shared,
    powerTargets,
    fullscreenTargets,
    cutoutTargets,
    tabletSurfaceMeshes,
  } = opts

  // Materials matching the real SumUp Solo + Charging Station
  const soloWhiteMat = new THREE.MeshStandardMaterial({
    color: '#f4f6f9',
    roughness: 0.3,
    metalness: 0.04,
  })
  const cradleWhiteMat = new THREE.MeshStandardMaterial({
    color: '#e9eef4',
    roughness: 0.34,
    metalness: 0.05,
  })
  const soloGlassBezelMat = new THREE.MeshStandardMaterial({
    color: '#0a0d14',
    roughness: 0.14,
    metalness: 0.2,
  })
  const soloRearAccentMat = new THREE.MeshStandardMaterial({
    color: '#dce3ec',
    roughness: 0.55,
    metalness: 0.04,
  })
  const rubberFootMat = new THREE.MeshStandardMaterial({
    color: '#2d3748',
    roughness: 0.88,
    metalness: 0.02,
  })
  const emvSlotDarkMat = new THREE.MeshStandardMaterial({
    color: '#111620',
    roughness: 0.45,
    metalness: 0.45,
  })
  const emvSlotTrimMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.3,
    metalness: 0.65,
  })
  const cableMat = new THREE.MeshStandardMaterial({
    color: '#1e2430',
    roughness: 0.65,
    metalness: 0.08,
  })

  disposables.push(
    soloWhiteMat,
    cradleWhiteMat,
    soloGlassBezelMat,
    soloRearAccentMat,
    rubberFootMat,
    emvSlotDarkMat,
    emvSlotTrimMat,
    cableMat,
  )

  // ── 1. Sculpted Matte-White Charging Cradle resting on TABLE_TOP_Y ───────
  const cradleGroup = new THREE.Group()
  cradleGroup.position.set(spec.x, TABLE_TOP_Y, TABLET_Z)
  webglScene.add(cradleGroup)

  const cradleW = tabletW + 28
  const cradleBaseD = 300
  const cradleBaseH = 38
  const cradleCenterZ = -32

  // Non-slip dark rubber base pad flush on the table
  const rubberShape = createRoundedRectShape(
    THREE,
    cradleW - 18,
    cradleBaseD - 18,
    36,
  )
  const rubberGeo = new THREE.ExtrudeGeometry(rubberShape, {
    depth: 8,
    bevelEnabled: false,
    curveSegments: 16,
  })
  rubberGeo.rotateX(Math.PI / 2)
  const rubberPad = new THREE.Mesh(rubberGeo, rubberFootMat)
  rubberPad.position.set(0, 8, cradleCenterZ)
  rubberPad.receiveShadow = true
  cradleGroup.add(rubberPad)

  // Rounded weighted white cradle base plate
  const baseShape = createRoundedRectShape(THREE, cradleW, cradleBaseD, 42)
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: cradleBaseH,
    bevelEnabled: true,
    bevelThickness: 8,
    bevelSize: 8,
    bevelSegments: 4,
    curveSegments: 18,
  })
  baseGeo.rotateX(Math.PI / 2)
  const cradleBase = new THREE.Mesh(baseGeo, cradleWhiteMat)
  cradleBase.position.set(0, cradleBaseH + 14, cradleCenterZ)
  cradleBase.castShadow = true
  cradleBase.receiveShadow = true
  cradleGroup.add(cradleBase)

  // Angled white rear cradle support spine hugging the back of the Solo
  const spineW = tabletW - 44
  const spineH = Math.round(tabletH * 0.62)
  const spineShape = createRoundedRectShape(THREE, spineW, spineH, 34)
  const spineGeo = new THREE.ExtrudeGeometry(spineShape, {
    depth: 54,
    bevelEnabled: true,
    bevelThickness: 10,
    bevelSize: 10,
    bevelSegments: 4,
    curveSegments: 16,
  })
  const cradleSpine = new THREE.Mesh(spineGeo, cradleWhiteMat)
  cradleSpine.position.set(
    0,
    centerY - TABLE_TOP_Y - 46,
    -68,
  )
  cradleSpine.rotation.x = tiltAngle
  cradleSpine.castShadow = true
  cradleSpine.receiveShadow = true
  cradleGroup.add(cradleSpine)

  // Front lip of charging cradle retaining the bottom edge of the Solo (sits below front bezel buttons)
  const lipGeo = new THREE.BoxGeometry(cradleW - 56, 22, 32)
  const cradleLip = new THREE.Mesh(lipGeo, cradleWhiteMat)
  cradleLip.position.set(0, cradleBaseH + 10, 102)
  cradleLip.rotation.x = tiltAngle * 0.45
  cradleLip.castShadow = true
  cradleLip.receiveShadow = true
  cradleGroup.add(cradleLip)

  // Rear USB-C port plug & short power cable exiting the back of the cradle
  const usbBootGeo = new THREE.BoxGeometry(34, 18, 28)
  const usbBoot = new THREE.Mesh(usbBootGeo, cableMat)
  usbBoot.position.set(0, 24, cradleCenterZ - cradleBaseD / 2 - 14)
  usbBoot.castShadow = true
  cradleGroup.add(usbBoot)

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 22, cradleCenterZ - cradleBaseD / 2 - 24),
    new THREE.Vector3(0, 14, cradleCenterZ - cradleBaseD / 2 - 80),
    new THREE.Vector3(-28, 8, cradleCenterZ - cradleBaseD / 2 - 170),
    new THREE.Vector3(-55, 8, cradleCenterZ - cradleBaseD / 2 - 280),
  ])
  const cableGeo = new THREE.TubeGeometry(cableCurve, 18, 6, 8, false)
  const powerCable = new THREE.Mesh(cableGeo, cableMat)
  powerCable.castShadow = true
  cradleGroup.add(powerCable)

  disposables.push(rubberGeo, baseGeo, spineGeo, lipGeo, usbBootGeo, cableGeo)

  // ── 2. SumUp Solo Rounded-Square Terminal Body ───────────────────────────
  const tabletGroup = new THREE.Group()
  tabletGroup.position.set(spec.x, centerY, TABLET_Z)
  tabletGroup.rotation.x = tiltAngle

  const outerCornerR = 52
  const bodyDepth = 40

  // Smoothly beveled pearl-white outer shell
  const shellShape = createRoundedRectShape(
    THREE,
    tabletW - 14,
    tabletH - 14,
    outerCornerR,
  )
  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: bodyDepth,
    bevelEnabled: true,
    bevelThickness: 11,
    bevelSize: 10,
    bevelSegments: 5,
    curveSegments: 22,
  })
  const soloShell = new THREE.Mesh(shellGeo, soloWhiteMat)
  // Extrude spans local z = -11..+51; placing at -bodyDepth - 12 (-52) puts the front face at z = -1,
  // cleanly behind cutoutMesh (z = +2) so the CSS3D Solo screen shows through unobstructed.
  soloShell.position.set(0, 0, -bodyDepth - 12)
  soloShell.castShadow = true
  soloShell.receiveShadow = true
  tabletGroup.add(soloShell)

  // Subtle recessed matte-grey back plate on the rear of the Solo
  const rearPlateShape = createRoundedRectShape(
    THREE,
    tabletW - 88,
    tabletH - 88,
    28,
  )
  const rearPlateGeo = new THREE.ExtrudeGeometry(rearPlateShape, {
    depth: 4,
    bevelEnabled: false,
    curveSegments: 16,
  })
  const rearPlate = new THREE.Mesh(rearPlateGeo, soloRearAccentMat)
  rearPlate.position.set(0, 0, -bodyDepth - 25)
  tabletGroup.add(rearPlate)

  // Glossy black edge-to-edge glass front bezel with punched screen opening
  const glassW = tabletW - 16
  const glassH = tabletH - 16
  const glassShape = createRoundedRectShape(THREE, glassW, glassH, 42)
  glassShape.holes.push(createRoundedRectPath(THREE, screenW, screenH, 12))
  const glassBezelGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: 5,
    bevelEnabled: true,
    bevelThickness: 1.5,
    bevelSize: 1.5,
    bevelSegments: 2,
    curveSegments: 20,
  })
  const glassBezel = new THREE.Mesh(glassBezelGeo, soloGlassBezelMat)
  glassBezel.position.set(0, 0, 1)
  glassBezel.castShadow = true
  tabletGroup.add(glassBezel)

  // Top-edge EMV chip card insertion slot (signature SumUp Solo feature)
  const emvTrimGeo = new THREE.BoxGeometry(236, 12, 20)
  const emvTrim = new THREE.Mesh(emvTrimGeo, emvSlotTrimMat)
  emvTrim.position.set(0, tabletH / 2 + 1, -26)
  tabletGroup.add(emvTrim)

  const emvSlitGeo = new THREE.BoxGeometry(220, 10, 9)
  const emvSlit = new THREE.Mesh(emvSlitGeo, emvSlotDarkMat)
  emvSlit.position.set(0, tabletH / 2 + 4, -26)
  tabletGroup.add(emvSlit)

  // Right-edge tactile side power key
  const sideKeyGeo = new THREE.BoxGeometry(10, 56, 16)
  const sideKey = new THREE.Mesh(sideKeyGeo, soloRearAccentMat)
  sideKey.position.set(tabletW / 2 + 3, 70, -30)
  sideKey.castShadow = true
  tabletGroup.add(sideKey)

  // Subtle status LED on the bottom-left bezel (reuses camDot on/off materials)
  const camDot = new THREE.Mesh(
    shared.camDotGeo,
    poweredOn ? shared.camDotOnMat : shared.camDotOffMat,
  )
  camDot.position.set(-tabletW / 2 + 68, -screenH / 2 - 22, 9.5)
  tabletGroup.add(camDot)

  // Bottom-right bezel Power / Reload & Fullscreen buttons (strictly outside screen cutout & clear of cradle lip)
  const btnScale = 0.8
  const powerBtnX = tabletW / 2 - 68
  const powerBtnY = -screenH / 2 - 24
  const powerBaseZ = 17

  const powerUserData = {
    tabletTitle: spec.title,
    tabletId: spec.id,
    kind: 'power' as const,
    poweredOn,
    controllablePower,
  }

  const powerBoss = new THREE.Mesh(shared.powerBossGeo, shared.bezelMat)
  powerBoss.rotation.x = Math.PI / 2
  powerBoss.scale.set(btnScale, 1, btnScale)
  powerBoss.position.set(powerBtnX, powerBtnY, 9)
  powerBoss.castShadow = true
  powerBoss.userData = powerUserData
  tabletGroup.add(powerBoss)
  powerTargets.push(powerBoss)

  const powerBtnGroup = new THREE.Group()
  powerBtnGroup.position.set(powerBtnX, powerBtnY, powerBaseZ)
  powerBtnGroup.scale.set(btnScale, btnScale, 1)
  tabletGroup.add(powerBtnGroup)

  const powerBody = new THREE.Mesh(shared.powerBodyGeo, shared.powerRimMat)
  powerBody.rotation.x = Math.PI / 2
  powerBody.castShadow = true
  powerBody.userData = powerUserData
  powerBtnGroup.add(powerBody)

  const powerFace = new THREE.Mesh(shared.powerFaceGeo, shared.powerFaceMat)
  powerFace.position.set(0, 0, 5.2)
  powerFace.userData = powerUserData
  powerBtnGroup.add(powerFace)

  markFocusSharp(powerBoss)
  markFocusSharp(powerBtnGroup)
  powerTargets.push(powerBody, powerFace)

  const fullscreenBtnX = powerBtnX - 56
  const fullscreenBtnY = powerBtnY
  const fullscreenBaseZ = powerBaseZ

  const fullscreenUserData = {
    tabletTitle: spec.title,
    tabletId: spec.id,
    kind: 'fullscreen' as const,
  }

  const fullscreenBoss = new THREE.Mesh(shared.powerBossGeo, shared.bezelMat)
  fullscreenBoss.rotation.x = Math.PI / 2
  fullscreenBoss.scale.set(btnScale, 1, btnScale)
  fullscreenBoss.position.set(fullscreenBtnX, fullscreenBtnY, 9)
  fullscreenBoss.castShadow = true
  fullscreenBoss.userData = fullscreenUserData
  tabletGroup.add(fullscreenBoss)
  fullscreenTargets.push(fullscreenBoss)

  const fullscreenBtnGroup = new THREE.Group()
  fullscreenBtnGroup.position.set(
    fullscreenBtnX,
    fullscreenBtnY,
    fullscreenBaseZ,
  )
  fullscreenBtnGroup.scale.set(btnScale, btnScale, 1)
  tabletGroup.add(fullscreenBtnGroup)

  const fullscreenBody = new THREE.Mesh(shared.powerBodyGeo, shared.powerRimMat)
  fullscreenBody.rotation.x = Math.PI / 2
  fullscreenBody.castShadow = true
  fullscreenBody.userData = fullscreenUserData
  fullscreenBtnGroup.add(fullscreenBody)

  const fullscreenFace = new THREE.Mesh(
    shared.powerFaceGeo,
    shared.fullscreenFaceMat,
  )
  fullscreenFace.position.set(0, 0, 5.2)
  fullscreenFace.userData = fullscreenUserData
  fullscreenBtnGroup.add(fullscreenFace)

  markFocusSharp(fullscreenBoss)
  markFocusSharp(fullscreenBtnGroup)
  fullscreenTargets.push(fullscreenBody, fullscreenFace)

  // Transparent NoBlending cutout plane (when ON) or dark screen surface (when OFF)
  const cutoutGeo = new THREE.PlaneGeometry(screenW + 12, screenH + 12)
  const cutoutMesh = new THREE.Mesh(
    cutoutGeo,
    poweredOn ? shared.cutoutOnMat : shared.screenOffMat,
  )
  cutoutMesh.position.set(0, 0, 2)
  if (!touchCapable && poweredOn) {
    cutoutMesh.layers.enable(FOCUS_SHARP_LAYER)
  }
  cutoutMesh.userData = {
    tabletTitle: spec.title,
    tabletId: spec.id,
    kind: 'screen',
    poweredOn,
    controllablePower,
  }
  tabletGroup.add(cutoutMesh)

  // On-screen "<- Login first" OSD prompt when pressing power on a disabled screen
  const osdW = Math.min(460, Math.round(screenW * 0.84))
  const osdH = Math.round(osdW * (144 / 512))
  const loginOsdGeo = new THREE.PlaneGeometry(osdW, osdH)
  const loginOsdMat = new THREE.MeshBasicMaterial({
    map: shared.loginFirstOsdTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const loginOsdMesh = new THREE.Mesh(loginOsdGeo, loginOsdMat)
  loginOsdMesh.position.set(0, 0, 6)
  loginOsdMesh.visible = false
  tabletGroup.add(loginOsdMesh)

  webglScene.add(tabletGroup)
  tabletGroup.updateMatrixWorld(true)

  disposables.push(
    shellGeo,
    rearPlateGeo,
    glassBezelGeo,
    emvTrimGeo,
    emvSlitGeo,
    sideKeyGeo,
    cutoutGeo,
    loginOsdGeo,
    loginOsdMat,
  )

  cutoutTargets.push(cutoutMesh)
  tabletSurfaceMeshes.push(
    cradleBase,
    cradleSpine,
    cradleLip,
    soloShell,
    glassBezel,
  )

  return {
    cutoutMesh,
    loginOsdMesh,
    loginOsdMat,
    camDot,
    powerBtnGroup,
    powerUserData,
    powerBaseZ,
    fullscreenBtnGroup,
    fullscreenBaseZ,
    outlineObjects: [tabletGroup, cradleGroup],
  }
}
