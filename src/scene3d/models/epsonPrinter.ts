import { isChristmasChestSeason } from '../../seasonal'
import { PRINTER_SIZE, PRINTER_X, PRINTER_Z, TABLE_TOP_Y } from '../config'
import { markFocusSharp } from '../focusBlurPass'
import {
  createMinecraftXmasChestSideTexture,
  createMinecraftXmasChestTopTexture,
  createMinecraftXmasLatchTexture,
  createMinecraftXmasRibbonTexture,
  createPrinterFrontTexture,
} from '../textures'
import type { Disposable, ThreeModule } from '../types'

function buildChristmasWrappedEpsonPrinter(
  THREE: ThreeModule,
  webglScene: InstanceType<ThreeModule['Scene']>,
  disposables: Disposable[],
) {
  const sideTexA = createMinecraftXmasChestSideTexture(THREE, 1)
  const sideTexB = createMinecraftXmasChestSideTexture(THREE, 2)
  const topTex = createMinecraftXmasChestTopTexture(THREE)
  const ribbonVertTex = createMinecraftXmasRibbonTexture(THREE, 'vertical')
  const ribbonHorizTex = createMinecraftXmasRibbonTexture(THREE, 'horizontal')
  const latchTex = createMinecraftXmasLatchTexture(THREE)

  const sideMatA = new THREE.MeshStandardMaterial({
    map: sideTexA,
    roughness: 0.72,
    metalness: 0.06,
  })
  const sideMatB = new THREE.MeshStandardMaterial({
    map: sideTexB,
    roughness: 0.72,
    metalness: 0.06,
  })
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    roughness: 0.72,
    metalness: 0.06,
  })
  const ribbonVertMat = new THREE.MeshStandardMaterial({
    map: ribbonVertTex,
    roughness: 0.52,
    metalness: 0.14,
  })
  const ribbonHorizMat = new THREE.MeshStandardMaterial({
    map: ribbonHorizTex,
    roughness: 0.52,
    metalness: 0.14,
  })
  const ribbonGoldMat = new THREE.MeshStandardMaterial({
    color: '#e8c229',
    roughness: 0.42,
    metalness: 0.35,
  })
  const latchMat = new THREE.MeshStandardMaterial({
    map: latchTex,
    roughness: 0.34,
    metalness: 0.55,
  })
  const printerSlotMat = new THREE.MeshStandardMaterial({
    color: '#1c0508',
    roughness: 0.7,
    metalness: 0.1,
  })
  // Kept for PrintManager blink hook compatibility
  const printerNetLedMat = new THREE.MeshStandardMaterial({
    color: '#3b82f6',
    emissive: '#3b82f6',
    emissiveIntensity: 0.8,
  })

  const printerBoxGeo = new THREE.BoxGeometry(PRINTER_SIZE, PRINTER_SIZE, PRINTER_SIZE)
  const printerSlotGeo = new THREE.BoxGeometry(220, 8, 24)
  const latchGeo = new THREE.BoxGeometry(46, 74, 24)

  // Minecraft blocky voxel bow geometry (all axis-aligned boxes, zero curves)
  const knotGeo = new THREE.BoxGeometry(58, 34, 58)
  const loopTopGeo = new THREE.BoxGeometry(74, 16, 46)
  const loopSideGeo = new THREE.BoxGeometry(16, 42, 46)
  const loopBaseGeo = new THREE.BoxGeometry(70, 14, 46)
  const tailGeo = new THREE.BoxGeometry(82, 10, 38)

  disposables.push(
    sideTexA,
    sideTexB,
    topTex,
    ribbonVertTex,
    ribbonHorizTex,
    latchTex,
    sideMatA,
    sideMatB,
    topMat,
    ribbonVertMat,
    ribbonHorizMat,
    ribbonGoldMat,
    latchMat,
    printerSlotMat,
    printerNetLedMat,
    printerBoxGeo,
    printerSlotGeo,
    latchGeo,
    knotGeo,
    loopTopGeo,
    loopSideGeo,
    loopBaseGeo,
    tailGeo,
  )

  const printerGroup = new THREE.Group()
  printerGroup.position.set(PRINTER_X, TABLE_TOP_Y, PRINTER_Z)
  webglScene.add(printerGroup)

  // BoxGeometry face order: +X, -X, +Y, -Y, +Z (front), -Z (back)
  const bodyMaterials = [sideMatB, sideMatB, topMat, topMat, sideMatA, sideMatA]
  const printerBody = new THREE.Mesh(printerBoxGeo, bodyMaterials)
  printerBody.position.set(0, PRINTER_SIZE / 2, 0)
  printerBody.castShadow = true
  printerBody.receiveShadow = true
  printerGroup.add(printerBody)

  // Subtle recessed receipt exit slot at the very top front edge (matches PrintManager slotY)
  const printerSlot = new THREE.Mesh(printerSlotGeo, printerSlotMat)
  printerSlot.position.set(0, PRINTER_SIZE - 22, PRINTER_SIZE / 2 - 11.5)
  printerGroup.add(printerSlot)

  // Classic Minecraft protruding golden chest latch centered on front (+Z) over lid seam (y ≈ 240)
  const latch = new THREE.Mesh(latchGeo, latchMat)
  latch.position.set(0, PRINTER_SIZE * 0.7, PRINTER_SIZE / 2 + 10)
  latch.castShadow = true
  latch.receiveShadow = true
  printerGroup.add(latch)

  // 3D Minecraft blocky gift bow on top of the chest (stays clear of front receipt exit path)
  const bowGroup = new THREE.Group()
  bowGroup.position.set(0, PRINTER_SIZE, 0)
  bowGroup.rotation.y = 0.22
  printerGroup.add(bowGroup)

  const knot = new THREE.Mesh(knotGeo, [
    ribbonGoldMat,
    ribbonGoldMat,
    ribbonHorizMat,
    ribbonHorizMat,
    ribbonVertMat,
    ribbonVertMat,
  ])
  knot.position.set(0, 17, 0)
  knot.castShadow = true
  knot.receiveShadow = true
  bowGroup.add(knot)

  const bowHorizMats = [
    ribbonGoldMat,
    ribbonGoldMat,
    ribbonHorizMat,
    ribbonHorizMat,
    ribbonGoldMat,
    ribbonGoldMat,
  ]
  const bowVertMats = [
    ribbonVertMat,
    ribbonVertMat,
    ribbonHorizMat,
    ribbonHorizMat,
    ribbonGoldMat,
    ribbonGoldMat,
  ]

  for (const dir of [-1, 1] as const) {
    const loopGroup = new THREE.Group()
    loopGroup.position.set(dir * 26, 0, 0)
    loopGroup.rotation.z = -dir * 0.16

    const loopBase = new THREE.Mesh(loopBaseGeo, bowHorizMats)
    loopBase.position.set(dir * 34, 8, 0)
    loopBase.castShadow = true
    loopBase.receiveShadow = true
    loopGroup.add(loopBase)

    const loopOuter = new THREE.Mesh(loopSideGeo, bowVertMats)
    loopOuter.position.set(dir * 64, 30, 0)
    loopOuter.castShadow = true
    loopOuter.receiveShadow = true
    loopGroup.add(loopOuter)

    const loopTop = new THREE.Mesh(loopTopGeo, bowHorizMats)
    loopTop.position.set(dir * 32, 48, 0)
    loopTop.castShadow = true
    loopTop.receiveShadow = true
    loopGroup.add(loopTop)

    bowGroup.add(loopGroup)
  }

  // Two angled flat blocky ribbon tails resting on the lid
  const tailLeft = new THREE.Mesh(tailGeo, bowHorizMats)
  tailLeft.position.set(-46, 5, 42)
  tailLeft.rotation.y = 0.62
  tailLeft.castShadow = true
  tailLeft.receiveShadow = true
  bowGroup.add(tailLeft)

  const tailRight = new THREE.Mesh(tailGeo, bowHorizMats)
  tailRight.position.set(46, 5, -42)
  tailRight.rotation.y = 0.62
  tailRight.castShadow = true
  tailRight.receiveShadow = true
  bowGroup.add(tailRight)

  markFocusSharp(printerGroup)

  return {
    printerNetLedMat,
    epsonSurfaceMeshes: [printerBody],
  }
}

export function buildEpsonPrinter(
  THREE: ThreeModule,
  webglScene: InstanceType<ThreeModule['Scene']>,
  disposables: Disposable[],
) {
  if (isChristmasChestSeason()) {
    return buildChristmasWrappedEpsonPrinter(THREE, webglScene, disposables)
  }

  const printerBodyMat = new THREE.MeshStandardMaterial({
    color: '#1b2029',
    roughness: 0.36,
    metalness: 0.35,
  })
  const printerTopMat = new THREE.MeshStandardMaterial({
    color: '#10141b',
    roughness: 0.28,
    metalness: 0.25,
  })
  const printerSlotMat = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.5,
    metalness: 0.35,
  })
  const printerBadgeTex = createPrinterFrontTexture(THREE)
  const printerBadgeMat = new THREE.MeshStandardMaterial({
    map: printerBadgeTex,
    roughness: 0.35,
    metalness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const printerPowerLedMat = new THREE.MeshStandardMaterial({
    color: '#1ec9a8',
    emissive: '#1ec9a8',
    emissiveIntensity: 0.9,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const printerNetLedMat = new THREE.MeshStandardMaterial({
    color: '#3b82f6',
    emissive: '#3b82f6',
    emissiveIntensity: 0.8,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })

  const printerBoxGeo = new THREE.BoxGeometry(PRINTER_SIZE, PRINTER_SIZE, PRINTER_SIZE)
  const printerTopCapGeo = new THREE.BoxGeometry(PRINTER_SIZE - 28, 12, PRINTER_SIZE - 28)
  const printerSlotGeo = new THREE.BoxGeometry(220, 18, 28)
  const printerBadgeGeo = new THREE.PlaneGeometry(180, 90)
  const ledGeo = new THREE.CircleGeometry(7, 14)

  disposables.push(
    printerBodyMat,
    printerTopMat,
    printerSlotMat,
    printerBadgeTex,
    printerBadgeMat,
    printerPowerLedMat,
    printerNetLedMat,
    printerBoxGeo,
    printerTopCapGeo,
    printerSlotGeo,
    printerBadgeGeo,
    ledGeo,
  )

  const printerGroup = new THREE.Group()
  printerGroup.position.set(PRINTER_X, TABLE_TOP_Y, PRINTER_Z)
  webglScene.add(printerGroup)

  const printerBody = new THREE.Mesh(printerBoxGeo, printerBodyMat)
  printerBody.position.set(0, PRINTER_SIZE / 2, 0)
  printerBody.castShadow = true
  printerBody.receiveShadow = true
  printerGroup.add(printerBody)

  const printerCap = new THREE.Mesh(printerTopCapGeo, printerTopMat)
  printerCap.position.set(0, PRINTER_SIZE + 3, 0)
  printerGroup.add(printerCap)

  const printerSlot = new THREE.Mesh(printerSlotGeo, printerSlotMat)
  printerSlot.position.set(0, PRINTER_SIZE - 22, PRINTER_SIZE / 2 - 12)
  printerGroup.add(printerSlot)

  const printerBadge = new THREE.Mesh(printerBadgeGeo, printerBadgeMat)
  printerBadge.position.set(0, PRINTER_SIZE * 0.42, PRINTER_SIZE / 2 + 2)
  printerGroup.add(printerBadge)

  const powerLed = new THREE.Mesh(ledGeo, printerPowerLedMat)
  powerLed.position.set(-112, PRINTER_SIZE - 38, PRINTER_SIZE / 2 + 2)
  printerGroup.add(powerLed)

  const netLed = new THREE.Mesh(ledGeo, printerNetLedMat)
  netLed.position.set(-84, PRINTER_SIZE - 38, PRINTER_SIZE / 2 + 2)
  printerGroup.add(netLed)

  markFocusSharp(printerGroup)

  return {
    printerNetLedMat,
    epsonSurfaceMeshes: [printerBody, printerCap],
  }
}
