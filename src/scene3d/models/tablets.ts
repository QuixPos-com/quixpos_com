import {
  TABLETS,
  TABLET_DEPTH,
  TABLET_Z,
  TABLE_TOP_Y,
  TILT_ANGLE,
} from '../config'
import { FOCUS_SHARP_LAYER, markFocusSharp } from '../focusBlurPass'
import { SCENE_WINDOW_NAME_PREFIX } from '../iframeChannel'
import {
  createFullscreenButtonTexture,
  createLoginFirstOsdTexture,
  createPowerButtonTexture,
} from '../textures'
import { buildSumUpSoloHardware } from './sumupSoloHardware'
import type {
  CSS3DObjectConstructor,
  Disposable,
  TabletInstance,
  ThreeModule,
} from '../types'

export function buildTablets(
  THREE: ThreeModule,
  CSS3DObject: CSS3DObjectConstructor,
  webglScene: InstanceType<ThreeModule['Scene']>,
  cssScene: InstanceType<ThreeModule['Scene']>,
  touchCapable: boolean,
  disposables: Disposable[],
  customContentById?: Record<string, HTMLElement>,
) {
  const shellMat = new THREE.MeshStandardMaterial({
    color: '#1b2230',
    roughness: 0.38,
    metalness: 0.65,
  })
  const bezelMat = new THREE.MeshStandardMaterial({
    color: '#0b0f17',
    roughness: 0.22,
    metalness: 0.25,
  })
  const standMat = new THREE.MeshStandardMaterial({
    color: '#374151',
    roughness: 0.3,
    metalness: 0.8,
  })
  const powerRimMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.25,
    metalness: 0.85,
  })
  const cutoutOnMat = touchCapable
    ? new THREE.MeshBasicMaterial({
        color: 0x0b1220,
        side: THREE.FrontSide,
      })
    : new THREE.MeshBasicMaterial({
        color: 0x000000,
        opacity: 0,
        transparent: true,
        blending: THREE.NoBlending,
        side: THREE.FrontSide,
      })
  const screenOffMat = new THREE.MeshStandardMaterial({
    color: '#070a10',
    roughness: 0.16,
    metalness: 0.35,
    side: THREE.FrontSide,
  })
  const camDotOnMat = new THREE.MeshStandardMaterial({
    color: '#1ec9a8',
    emissive: '#0f9f86',
    emissiveIntensity: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const camDotOffMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    emissive: '#000000',
    emissiveIntensity: 0,
    roughness: 0.4,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })

  const powerIdleTex = createPowerButtonTexture(THREE, 'on')
  const powerActiveTex = createPowerButtonTexture(THREE, 'active')
  const powerOffTex = createPowerButtonTexture(THREE, 'off')
  const fullscreenIdleTex = createFullscreenButtonTexture(THREE, false)
  const fullscreenActiveTex = createFullscreenButtonTexture(THREE, true)
  const loginFirstOsdTex = createLoginFirstOsdTexture(THREE)

  const camDotGeo = new THREE.CircleGeometry(7, 16)
  const vesaArmGeo = new THREE.BoxGeometry(110, 70, 96)
  const vesaPlateGeo = new THREE.BoxGeometry(160, 120, 20)
  const powerBossGeo = new THREE.CylinderGeometry(26, 28, 16, 24)
  const powerBodyGeo = new THREE.CylinderGeometry(20, 20, 10, 24)
  const powerFaceGeo = new THREE.CircleGeometry(19.2, 24)

  disposables.push(
    shellMat,
    bezelMat,
    standMat,
    powerRimMat,
    cutoutOnMat,
    screenOffMat,
    camDotOnMat,
    camDotOffMat,
    powerIdleTex,
    powerActiveTex,
    powerOffTex,
    fullscreenIdleTex,
    fullscreenActiveTex,
    loginFirstOsdTex,
    camDotGeo,
    vesaArmGeo,
    vesaPlateGeo,
    powerBossGeo,
    powerBodyGeo,
    powerFaceGeo,
  )

  const tabletInstances: TabletInstance[] = []
  const cutoutTargets: Array<InstanceType<ThreeModule['Mesh']>> = []
  const powerTargets: Array<InstanceType<ThreeModule['Mesh']>> = []
  const fullscreenTargets: Array<InstanceType<ThreeModule['Mesh']>> = []
  const tabletSurfaceMeshes: Array<InstanceType<ThreeModule['Mesh']>> = []

  for (const spec of TABLETS) {
    const visibleCssW = spec.crop ? spec.crop.w : spec.cssW
    const visibleCssH = spec.crop ? spec.crop.h : spec.cssH
    const screenW = Math.round(visibleCssW * spec.physicalScale)
    const screenH = Math.round(visibleCssH * spec.physicalScale)
    const tabletW = screenW + spec.bezelPad * 2
    const tabletH = screenH + spec.bezelPad * 2

    const tiltAngle = spec.tiltAngle ?? TILT_ANGLE
    const centerYOffset =
      (tabletH / 2) * Math.cos(tiltAngle) + spec.bottomClearance
    const centerY = TABLE_TOP_Y + centerYOffset
    const standBaseY = TABLE_TOP_Y

    const poweredOn = spec.initialPower !== false
    const controllablePower = !spec.canControlScreens

    const powerFaceMat = new THREE.MeshStandardMaterial({
      map: poweredOn ? powerIdleTex : powerOffTex,
      emissive: poweredOn ? '#0f9f86' : '#334155',
      emissiveIntensity: poweredOn ? 0.35 : 0.12,
      roughness: 0.25,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })

    const fullscreenFaceMat = new THREE.MeshStandardMaterial({
      map: fullscreenIdleTex,
      emissive: '#0f9f86',
      emissiveIntensity: 0.32,
      roughness: 0.25,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })

    disposables.push(powerFaceMat, fullscreenFaceMat)

    let cutoutMesh: InstanceType<ThreeModule['Mesh']>
    let loginOsdMesh: InstanceType<ThreeModule['Mesh']>
    let loginOsdMat: InstanceType<ThreeModule['MeshBasicMaterial']>
    let camDot: InstanceType<ThreeModule['Mesh']>
    let powerBtnGroup: InstanceType<ThreeModule['Group']>
    let powerUserData: TabletInstance['powerUserData']
    let powerBaseZ: number
    let fullscreenBtnGroup: InstanceType<ThreeModule['Group']>
    let fullscreenBaseZ: number
    let outlineObjects: Array<InstanceType<ThreeModule['Object3D']>>

    if (spec.kind === 'solo-emulator') {
      const soloHw = buildSumUpSoloHardware({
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
        shared: {
          bezelMat,
          powerRimMat,
          cutoutOnMat,
          screenOffMat,
          camDotOnMat,
          camDotOffMat,
          powerFaceMat,
          fullscreenFaceMat,
          loginFirstOsdTex,
          camDotGeo,
          powerBossGeo,
          powerBodyGeo,
          powerFaceGeo,
        },
        powerTargets,
        fullscreenTargets,
        cutoutTargets,
        tabletSurfaceMeshes,
      })
      cutoutMesh = soloHw.cutoutMesh
      loginOsdMesh = soloHw.loginOsdMesh
      loginOsdMat = soloHw.loginOsdMat
      camDot = soloHw.camDot
      powerBtnGroup = soloHw.powerBtnGroup
      powerUserData = soloHw.powerUserData
      powerBaseZ = soloHw.powerBaseZ
      fullscreenBtnGroup = soloHw.fullscreenBtnGroup
      fullscreenBaseZ = soloHw.fullscreenBaseZ
      outlineObjects = soloHw.outlineObjects
    } else {
      const backShellGeo = new THREE.BoxGeometry(
        tabletW,
        tabletH,
        TABLET_DEPTH - 8,
      )
      const bezelTopGeo = new THREE.BoxGeometry(tabletW, spec.bezelPad, 10)
      const bezelSideGeo = new THREE.BoxGeometry(spec.bezelPad, screenH, 10)
      // Extend cutout 6 units under the opaque front bezel bars so NoBlending's un-antialiased edge is hidden behind MSAA bezel geometry
      const cutoutGeo = new THREE.PlaneGeometry(screenW + 12, screenH + 12)
      const footW = Math.min(580, Math.max(280, Math.round(tabletW * 0.65)))
      const baseFootGeo = new THREE.BoxGeometry(footW, 32, 340)
      const neckH = Math.max(240, Math.round(centerY - standBaseY))
      const neckGeo = new THREE.BoxGeometry(110, neckH, 64)

      disposables.push(
        backShellGeo,
        bezelTopGeo,
        bezelSideGeo,
        cutoutGeo,
        baseFootGeo,
        neckGeo,
      )

      // Stand on tabletop
      const foot = new THREE.Mesh(baseFootGeo, standMat)
      foot.position.set(spec.x, standBaseY + 16, TABLET_Z - 140)
      foot.castShadow = true
      foot.receiveShadow = true
      webglScene.add(foot)

      const neck = new THREE.Mesh(neckGeo, standMat)
      neck.position.set(spec.x, standBaseY + neckH / 2 + 16, TABLET_Z - 140)
      neck.castShadow = true
      neck.receiveShadow = true
      webglScene.add(neck)

      const vesaArm = new THREE.Mesh(vesaArmGeo, standMat)
      vesaArm.position.set(spec.x, centerY, TABLET_Z - 96)
      vesaArm.castShadow = true
      webglScene.add(vesaArm)

      // Tablet body group
      const tabletGroup = new THREE.Group()
      tabletGroup.position.set(spec.x, centerY, TABLET_Z)
      tabletGroup.rotation.x = tiltAngle

      // Back aluminum shell
      const backShell = new THREE.Mesh(backShellGeo, shellMat)
      backShell.position.set(0, 0, -12)
      backShell.castShadow = true
      backShell.receiveShadow = true
      tabletGroup.add(backShell)

      // Rear VESA plate flush against the back shell
      const vesaPlate = new THREE.Mesh(vesaPlateGeo, standMat)
      vesaPlate.position.set(0, 0, -28)
      vesaPlate.castShadow = true
      tabletGroup.add(vesaPlate)

      // Four bezel bars surrounding the screen cutout
      const topBezel = new THREE.Mesh(bezelTopGeo, bezelMat)
      topBezel.position.set(0, (screenH + spec.bezelPad) / 2, 3)
      topBezel.castShadow = true
      tabletGroup.add(topBezel)

      const bottomBezel = new THREE.Mesh(bezelTopGeo, bezelMat)
      bottomBezel.position.set(0, -(screenH + spec.bezelPad) / 2, 3)
      bottomBezel.castShadow = true
      tabletGroup.add(bottomBezel)

      const leftBezel = new THREE.Mesh(bezelSideGeo, bezelMat)
      leftBezel.position.set(-(screenW + spec.bezelPad) / 2, 0, 3)
      leftBezel.castShadow = true
      tabletGroup.add(leftBezel)

      const rightBezel = new THREE.Mesh(bezelSideGeo, bezelMat)
      rightBezel.position.set((screenW + spec.bezelPad) / 2, 0, 3)
      rightBezel.castShadow = true
      tabletGroup.add(rightBezel)

      // Front webcam indicator dot
      camDot = new THREE.Mesh(
        camDotGeo,
        poweredOn ? camDotOnMat : camDotOffMat,
      )
      camDot.position.set(0, (screenH + spec.bezelPad) / 2, 9)
      tabletGroup.add(camDot)

      // Bottom-right bezel Power / Reload button (strictly outside screen cutout bounds)
      const powerBtnX = tabletW / 2 - 38
      const powerBtnY = -screenH / 2 - Math.max(spec.bezelPad / 2, 26)
      powerBaseZ = 11

      powerUserData = {
        tabletTitle: spec.title,
        tabletId: spec.id,
        kind: 'power' as const,
        poweredOn,
        controllablePower,
      }

      const powerBoss = new THREE.Mesh(powerBossGeo, bezelMat)
      powerBoss.rotation.x = Math.PI / 2
      powerBoss.position.set(powerBtnX, powerBtnY, 2)
      powerBoss.castShadow = true
      powerBoss.userData = powerUserData
      tabletGroup.add(powerBoss)
      powerTargets.push(powerBoss)

      powerBtnGroup = new THREE.Group()
      powerBtnGroup.position.set(powerBtnX, powerBtnY, powerBaseZ)
      tabletGroup.add(powerBtnGroup)

      const powerBody = new THREE.Mesh(powerBodyGeo, powerRimMat)
      powerBody.rotation.x = Math.PI / 2
      powerBody.castShadow = true
      powerBody.userData = powerUserData
      powerBtnGroup.add(powerBody)

      const powerFace = new THREE.Mesh(powerFaceGeo, powerFaceMat)
      powerFace.position.set(0, 0, 5.2)
      powerFace.userData = powerUserData
      powerBtnGroup.add(powerFace)

      markFocusSharp(powerBoss)
      markFocusSharp(powerBtnGroup)
      powerTargets.push(powerBody, powerFace)

      // Bottom-right bezel Fullscreen focus button (mounted immediately left of the power button)
      const fullscreenBtnX = powerBtnX - 66
      const fullscreenBtnY = powerBtnY
      fullscreenBaseZ = powerBaseZ

      const fullscreenUserData = {
        tabletTitle: spec.title,
        tabletId: spec.id,
        kind: 'fullscreen' as const,
      }

      const fullscreenBoss = new THREE.Mesh(powerBossGeo, bezelMat)
      fullscreenBoss.rotation.x = Math.PI / 2
      fullscreenBoss.position.set(fullscreenBtnX, fullscreenBtnY, 2)
      fullscreenBoss.castShadow = true
      fullscreenBoss.userData = fullscreenUserData
      tabletGroup.add(fullscreenBoss)
      fullscreenTargets.push(fullscreenBoss)

      fullscreenBtnGroup = new THREE.Group()
      fullscreenBtnGroup.position.set(
        fullscreenBtnX,
        fullscreenBtnY,
        fullscreenBaseZ,
      )
      tabletGroup.add(fullscreenBtnGroup)

      const fullscreenBody = new THREE.Mesh(powerBodyGeo, powerRimMat)
      fullscreenBody.rotation.x = Math.PI / 2
      fullscreenBody.castShadow = true
      fullscreenBody.userData = fullscreenUserData
      fullscreenBtnGroup.add(fullscreenBody)

      const fullscreenFace = new THREE.Mesh(powerFaceGeo, fullscreenFaceMat)
      fullscreenFace.position.set(0, 0, 5.2)
      fullscreenFace.userData = fullscreenUserData
      fullscreenBtnGroup.add(fullscreenFace)

      markFocusSharp(fullscreenBoss)
      markFocusSharp(fullscreenBtnGroup)
      fullscreenTargets.push(fullscreenBody, fullscreenFace)

      // Transparent NoBlending cutout plane (when ON) or dark screen surface (when OFF)
      cutoutMesh = new THREE.Mesh(
        cutoutGeo,
        poweredOn ? cutoutOnMat : screenOffMat,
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
      loginOsdMat = new THREE.MeshBasicMaterial({
        map: loginFirstOsdTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
      disposables.push(loginOsdGeo, loginOsdMat)

      loginOsdMesh = new THREE.Mesh(loginOsdGeo, loginOsdMat)
      loginOsdMesh.position.set(0, 0, 5)
      loginOsdMesh.visible = false
      tabletGroup.add(loginOsdMesh)

      webglScene.add(tabletGroup)
      tabletGroup.updateMatrixWorld(true)

      tabletSurfaceMeshes.push(
        foot,
        neck,
        vesaArm,
        backShell,
        vesaPlate,
        topBezel,
        bottomBezel,
        leftBezel,
        rightBezel,
      )
      cutoutTargets.push(cutoutMesh)
      outlineObjects = [tabletGroup, foot, neck, vesaArm]
    }

    // Real DOM iframe inside CSS3DObject
    // On mobile/touch GPUs (DPR 2.6-3.0), cap uncropped widescreen CSS resolution to 1280px
    // and compensate via cssObject.scale so backing surface width*DPR stays under 4096px
    // while preserving exact 3D monitor dimensions and desktop layout breakpoints.
    const MAX_TOUCH_CSS_W = 1280
    const domDownscale =
      touchCapable && !spec.crop && spec.cssW > MAX_TOUCH_CSS_W
        ? MAX_TOUCH_CSS_W / spec.cssW
        : 1
    const domCssW = Math.round(spec.cssW * domDownscale)
    const domCssH = Math.round(spec.cssH * domDownscale)
    const domVisibleW = spec.crop ? visibleCssW : domCssW
    const domVisibleH = spec.crop ? visibleCssH : domCssH
    const cssScale = spec.physicalScale * (spec.cssW / domCssW)

    const wrapperEl = document.createElement('div')
    wrapperEl.className = 'tablet-screen-frame'
    wrapperEl.style.width = `${domVisibleW}px`
    wrapperEl.style.height = `${domVisibleH}px`
    if (!poweredOn) {
      wrapperEl.style.visibility = 'hidden'
      wrapperEl.style.pointerEvents = 'none'
    }

    const customEl = customContentById?.[spec.id] ?? null
    let iframeEl: HTMLIFrameElement | null = null
    let contentEl: HTMLElement

    if (customEl) {
      customEl.style.width = `${domVisibleW}px`
      customEl.style.height = `${domVisibleH}px`
      if (!poweredOn) {
        customEl.style.pointerEvents = 'none'
      }
      wrapperEl.appendChild(customEl)
      contentEl = customEl
    } else {
      iframeEl = document.createElement('iframe')
      iframeEl.className = 'tablet-screen-iframe'
      iframeEl.name = `${SCENE_WINDOW_NAME_PREFIX}${spec.id}`
      iframeEl.style.width = `${domCssW}px`
      iframeEl.style.height = `${domCssH}px`
      if (!poweredOn) {
        iframeEl.style.pointerEvents = 'none'
      }
      iframeEl.title = `${spec.title} (${spec.subtitle})`
      iframeEl.allow = 'clipboard-read; clipboard-write'

      if (spec.crop) {
        const cropEl = document.createElement('div')
        cropEl.className = 'tablet-screen-crop'
        iframeEl.style.position = 'relative'
        iframeEl.style.left = `${-spec.crop.x}px`
        iframeEl.style.top = `${-spec.crop.y}px`
        cropEl.appendChild(iframeEl)
        wrapperEl.appendChild(cropEl)
      } else {
        wrapperEl.appendChild(iframeEl)
      }
      contentEl = iframeEl
    }

    const cssObject = new CSS3DObject(wrapperEl)
    cssObject.visible = poweredOn
    cutoutMesh.getWorldPosition(cssObject.position)
    cutoutMesh.getWorldQuaternion(cssObject.quaternion)
    cssObject.scale.set(cssScale, cssScale, 1)
    cssScene.add(cssObject)

    tabletInstances.push({
      spec,
      poweredOn,
      enabledByMain: Boolean(spec.canControlScreens || poweredOn),
      loginPromptTimer: 0,
      cutoutMesh,
      loginOsdMesh,
      loginOsdMat,
      camDot,
      powerBtnGroup,
      powerFaceMat,
      powerUserData,
      powerBaseZ,
      powerHover: 0,
      powerPressAnim: 0,
      reloadFlash: 0,
      fullscreenBtnGroup,
      fullscreenFaceMat,
      fullscreenBaseZ,
      fullscreenHover: 0,
      fullscreenPressAnim: 0,
      cssObject,
      wrapperEl,
      iframeEl,
      contentEl,
      tabletW,
      tabletH,
      centerY,
      outlineObjects,
    })
  }

  return {
    tabletInstances,
    cutoutTargets,
    powerTargets,
    fullscreenTargets,
    tabletSurfaceMeshes,
    cutoutOnMat,
    screenOffMat,
    camDotOnMat,
    camDotOffMat,
    powerIdleTex,
    powerActiveTex,
    powerOffTex,
    fullscreenIdleTex,
    fullscreenActiveTex,
  }
}
