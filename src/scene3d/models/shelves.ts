import {
  BACK_SHELF_BAYS,
  ROOM_BACK_Z,
  ROOM_FRONT_Z,
  ROOM_HALF_W,
  ROOM_HEIGHT,
  SHELF_BAY_W,
  SHELF_BOARD_THICKNESS,
  SHELF_DEPTH,
  SHELF_HEIGHT,
  SHELF_LEVEL_YS,
  SIDE_SHELF_BAYS,
  TABLE_TOP_Y,
  TABLE_Z,
  WALL_THICKNESS,
} from '../config'
import { markFocusSharp } from '../focusBlurPass'
import { drawBarcode1D } from '../printers/barcodes'
import {
  createShelfLedWashTexture,
  createShelfLightPoolTexture,
  createWallLogoLampHaloTexture,
  createWoodTexture,
} from '../textures'
import type {
  Disposable,
  ShelfProductInput,
  ShelfProductSummary,
  ShelfSlot,
  ShelfWallId,
  ThreeModule,
} from '../types'

interface ShelvingUnitSpec {
  wall: ShelfWallId
  bays: number
  originX: number
  originZ: number
  facingYaw: number
}

interface NormalizedProduct {
  id: string
  sku?: string
  name?: string
  price?: number | string
  priceCents?: number
  currency?: string
  priceText?: string
  imageUrl?: string
  stock: number
  slotId?: string
  wall?: ShelfWallId
  aspectRatio: number
  boxColor: string
  maxVisible?: number
}

interface CachedProductImage {
  status: 'queued' | 'loading' | 'loaded' | 'error'
  aspectRatio: number
  image: HTMLImageElement | null
  callbacks: Array<() => void>
}

interface ProductPlan {
  product: NormalizedProduct
  dims: ReturnType<typeof computeBoxDimensions>
  slots: Array<{ slot: ShelfSlot; count: number }>
  targetCount: number
}

interface ProductRenderState {
  product: NormalizedProduct
  group: InstanceType<ThreeModule['Group']>
  meshes: Array<InstanceType<ThreeModule['Mesh']>>
  interactiveMeshes: Array<InstanceType<ThreeModule['Mesh']>>
  boxIds: string[]
  disposables: Disposable[]
  boxGeo: InstanceType<ThreeModule['BoxGeometry']>
  topTapeGeo: InstanceType<ThreeModule['BoxGeometry']>
  labelGeo: InstanceType<ThreeModule['PlaneGeometry']>
  bottomBarcodeGeo: InstanceType<ThreeModule['PlaneGeometry']> | null
  cardboardMat: InstanceType<ThreeModule['MeshStandardMaterial']>
  frontLabelMat: InstanceType<ThreeModule['MeshStandardMaterial']>
  bottomBarcodeMat: InstanceType<ThreeModule['MeshStandardMaterial']> | null
  dims: ReturnType<typeof computeBoxDimensions>
  placedSlotIds: string[]
  renderedBoxes: number
}

interface ShelfBoxInstance {
  boxId: string
  productId: string
  slotId: string
  boxGroup: InstanceType<ThreeModule['Group']>
  dims: ReturnType<typeof computeBoxDimensions>
  shelfPos: InstanceType<ThreeModule['Vector3']>
  shelfQuat: InstanceType<ThreeModule['Quaternion']>
  tableQuat: InstanceType<ThreeModule['Quaternion']>
  tableJitterX: number
  tableJitterZ: number
  targetPos: InstanceType<ThreeModule['Vector3']>
  targetQuat: InstanceType<ThreeModule['Quaternion']>
  onTable: boolean
  tableStackIndex: number
  animating: boolean
}

interface PendingBoxTask {
  generation: number
  plan: ProductPlan
  slotId: string
  worldX: number
  worldY: number
  worldZ: number
  yaw: number
}

const WALL_ORDER: Record<ShelfWallId, number> = {
  back: 0,
  left: 1,
  right: 2,
}

// Eye-level and counter-level shelves first, then top and bottom
const LEVEL_ORDER: Record<number, number> = {
  2: 0,
  1: 1,
  3: 2,
  0: 3,
}

// Center-out bay ordering so first items appear right behind the POS counter
const BACK_BAY_ORDER: Record<number, number> = {
  1: 0,
  2: 1,
  0: 2,
  3: 3,
}

const MAX_CONCURRENT_IMAGE_FETCHES = 3
const BOX_SPAWN_INTERVAL_MS = 28
const SUMMARY_EMIT_INTERVAL_MS = 450

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function computeBoxDimensions(rawAspect: number) {
  const aspect = clamp(
    Number.isFinite(rawAspect) && rawAspect > 0 ? rawAspect : 1,
    0.35,
    2.4,
  )
  const baseSize = 860
  let boxW = clamp(baseSize * Math.sqrt(aspect), 460, 1460)
  let boxH = clamp(boxW / aspect, 440, 1280)
  boxW = clamp(boxH * aspect, 460, 1460)
  const boxD = clamp(Math.min(boxW, boxH) * 0.56, 380, 560)
  return { boxW, boxH, boxD, aspect }
}

function computeSlotLayoutCapacity(
  slot: ShelfSlot,
  boxW: number,
  boxH: number,
  boxD: number,
) {
  const gapX = 220
  const gapZ = 220
  const gapY = 24
  const cols = Math.max(1, Math.floor((slot.usableWidth + gapX) / (boxW + gapX)))
  const rows = Math.max(1, Math.floor((slot.usableDepth + gapZ) / (boxD + gapZ)))
  const stacks = Math.max(
    1,
    Math.floor((slot.clearanceHeight - 60 + gapY) / (boxH + gapY)),
  )
  return {
    cols,
    rows,
    stacks,
    gapX,
    gapZ,
    gapY,
    capacity: cols * rows * stacks,
  }
}

function formatShelfPrice(
  price?: number | string,
  priceCents?: number,
  currency?: string,
): string | undefined {
  const cur =
    typeof currency === 'string' && currency.trim()
      ? currency.trim().toUpperCase()
      : 'EUR'
  const formatAmount = (val: number) => {
    const num = new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val)
    if (cur === 'EUR') return `${num} €`
    if (cur === 'USD') return `$${num}`
    if (cur === 'GBP') return `£${num}`
    return `${num} ${cur}`
  }

  if (typeof priceCents === 'number' && Number.isFinite(priceCents)) {
    return formatAmount(priceCents / 100)
  }
  if (typeof price === 'number' && Number.isFinite(price)) {
    return formatAmount(price)
  }
  if (typeof price === 'string') {
    const trimmed = price.trim()
    if (!trimmed) return undefined
    // If caller already included a currency symbol/code, keep as-is
    if (/[€$£]|[A-Z]{3}/i.test(trimmed)) return trimmed
    const parsed = Number(trimmed.replace(',', '.'))
    if (Number.isFinite(parsed)) {
      return formatAmount(parsed)
    }
    return trimmed
  }
  return undefined
}

function drawPriceBadgeOnLabel(
  ctx: CanvasRenderingContext2D,
  w: number,
  priceText: string,
) {
  const padX = Math.max(12, Math.round(w * 0.032))
  const padY = Math.max(7, Math.round(w * 0.018))
  const fontSize = Math.max(22, Math.min(34, Math.round(w * 0.068)))
  ctx.save()
  ctx.font = `800 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`
  const textW = Math.ceil(ctx.measureText(priceText).width)
  const badgeW = textW + padX * 2
  const badgeH = fontSize + padY * 2
  const bx = w - badgeW - 14
  const by = 14

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(bx, by, badgeW, badgeH, 10)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(priceText, bx + badgeW / 2, by + badgeH / 2 + 1)
  ctx.restore()
}

function createBottomBarcodeTexture(THREE: ThreeModule, sku: string) {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // Crisp white adhesive sticker background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#cbd5e1'
  ctx.lineWidth = 4
  ctx.strokeRect(4, 4, w - 8, h - 8)

  drawBarcode1D(ctx, sku, {
    x: w / 2,
    y: 26,
    height: 154,
    moduleWidth: 3,
    maxWidth: w - 48,
    hriPosition: 'below',
    align: 'center',
    color: '#000000',
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function createBoxFrontLabelTexture(
  THREE: ThreeModule,
  opts: {
    img?: HTMLImageElement | null
    aspect: number
    title: string
    sku?: string
    priceText?: string
  },
) {
  const maxDim = 512
  const w =
    opts.aspect >= 1
      ? maxDim
      : Math.max(192, Math.round(maxDim * opts.aspect))
  const h =
    opts.aspect >= 1
      ? Math.max(192, Math.round(maxDim / opts.aspect))
      : maxDim

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)

  if (opts.img) {
    ctx.drawImage(opts.img, 0, 0, w, h)
  } else {
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#cbd5e1'
    ctx.lineWidth = 6
    ctx.strokeRect(6, 6, w - 12, h - 12)

    const hdrH = Math.min(54, Math.round(h * 0.2))
    ctx.fillStyle = '#0f766e'
    ctx.fillRect(18, 18, w - 36, hdrH)
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 24px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(opts.sku || 'PRODUKT', 30, 18 + hdrH / 2, w - 160)

    ctx.fillStyle = '#0f172a'
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(opts.title || 'Artikel', w / 2, h * 0.56, w - 48)
  }

  if (opts.priceText) {
    drawPriceBadgeOnLabel(ctx, w, opts.priceText)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function buildWallsAndShelves(
  THREE: ThreeModule,
  webglScene: InstanceType<ThreeModule['Scene']>,
  disposables: Disposable[],
  onBoxesChanged?: (summary: ShelfProductSummary[]) => void,
  onScheduleRender?: () => void,
) {
  const roomGroup = new THREE.Group()
  const staticSurfaceMeshes: Array<InstanceType<ThreeModule['Mesh']>> = []
  const shelfSlots: ShelfSlot[] = []

  // 1. Room Walls & Trim
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#eae5dc',
    roughness: 0.92,
    metalness: 0.0,
  })
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: '#1f2937',
    roughness: 0.48,
    metalness: 0.35,
  })
  const wallCapMat = new THREE.MeshStandardMaterial({
    color: '#d6cfc2',
    roughness: 0.78,
    metalness: 0.04,
  })
  disposables.push(wallMat, baseboardMat, wallCapMat)

  const roomFullW = ROOM_HALF_W * 2 + WALL_THICKNESS * 2
  const roomDepth = ROOM_FRONT_Z - ROOM_BACK_Z
  const roomMidZ = (ROOM_BACK_Z + ROOM_FRONT_Z) / 2
  const baseboardH = 360
  const baseboardD = 48
  const capH = 140
  const capW = WALL_THICKNESS + 60

  const wallBackGeo = new THREE.BoxGeometry(roomFullW, ROOM_HEIGHT, WALL_THICKNESS)
  const wallSideGeo = new THREE.BoxGeometry(WALL_THICKNESS, ROOM_HEIGHT, roomDepth)
  const baseXGeo = new THREE.BoxGeometry(ROOM_HALF_W * 2, baseboardH, baseboardD)
  const baseZGeo = new THREE.BoxGeometry(baseboardD, baseboardH, roomDepth)
  const capXGeo = new THREE.BoxGeometry(roomFullW, capH, capW)
  const capZGeo = new THREE.BoxGeometry(capW, capH, roomDepth)
  disposables.push(wallBackGeo, wallSideGeo, baseXGeo, baseZGeo, capXGeo, capZGeo)

  const addRoomMesh = (
    geo: InstanceType<ThreeModule['BoxGeometry']>,
    mat: InstanceType<ThreeModule['Material']>,
    x: number,
    y: number,
    z: number,
    registerSurface = true,
  ) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    roomGroup.add(mesh)
    if (registerSurface) {
      staticSurfaceMeshes.push(mesh)
    }
    return mesh
  }

  // Back, front, left, right walls
  addRoomMesh(wallBackGeo, wallMat, 0, ROOM_HEIGHT / 2, ROOM_BACK_Z - WALL_THICKNESS / 2)
  addRoomMesh(wallBackGeo, wallMat, 0, ROOM_HEIGHT / 2, ROOM_FRONT_Z + WALL_THICKNESS / 2)
  addRoomMesh(wallSideGeo, wallMat, -ROOM_HALF_W - WALL_THICKNESS / 2, ROOM_HEIGHT / 2, roomMidZ)
  addRoomMesh(wallSideGeo, wallMat, ROOM_HALF_W + WALL_THICKNESS / 2, ROOM_HEIGHT / 2, roomMidZ)

  // Baseboards
  addRoomMesh(baseXGeo, baseboardMat, 0, baseboardH / 2, ROOM_BACK_Z + baseboardD / 2, false)
  addRoomMesh(baseXGeo, baseboardMat, 0, baseboardH / 2, ROOM_FRONT_Z - baseboardD / 2, false)
  addRoomMesh(baseZGeo, baseboardMat, -ROOM_HALF_W + baseboardD / 2, baseboardH / 2, roomMidZ, false)
  addRoomMesh(baseZGeo, baseboardMat, ROOM_HALF_W - baseboardD / 2, baseboardH / 2, roomMidZ, false)

  // Top wall cap molding
  addRoomMesh(capXGeo, wallCapMat, 0, ROOM_HEIGHT + capH / 2, ROOM_BACK_Z - WALL_THICKNESS / 2, false)
  addRoomMesh(capXGeo, wallCapMat, 0, ROOM_HEIGHT + capH / 2, ROOM_FRONT_Z + WALL_THICKNESS / 2, false)
  addRoomMesh(capZGeo, wallCapMat, -ROOM_HALF_W - WALL_THICKNESS / 2, ROOM_HEIGHT + capH / 2, roomMidZ, false)
  addRoomMesh(capZGeo, wallCapMat, ROOM_HALF_W + WALL_THICKNESS / 2, ROOM_HEIGHT + capH / 2, roomMidZ, false)

  // Large 3D QuixPOS chromatic wall sculpture on the wall behind spawn (visible when player turns 180°):
  // - Front #43d7aa emblem stands proud above the wall on dark metallic standoffs
  // - Magenta (#ff2e63) and cyan (#00c8ff) color layers glow like neon/LED lamps behind it
  const wallLogoGroup = new THREE.Group()
  wallLogoGroup.position.set(0, ROOM_HEIGHT / 2, ROOM_FRONT_Z)
  wallLogoGroup.rotation.y = Math.PI
  roomGroup.add(wallLogoGroup)

  const wallLogoDisposables: Disposable[] = []
  let wallLogoCancelled = false
  disposables.push({
    dispose: () => {
      wallLogoCancelled = true
      for (const d of wallLogoDisposables) {
        try {
          d.dispose()
        } catch {
          // ignore
        }
      }
      wallLogoDisposables.length = 0
    },
  })

  void Promise.all([
    import('three/examples/jsm/loaders/SVGLoader.js'),
    fetch('/quixpos-logo-chromatic.svg').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.text()
    }),
  ])
    .then(([{ SVGLoader }, svgText]) => {
      if (wallLogoCancelled) return

      const pathDs = Array.from(
        svgText.matchAll(/<path[^>]*\bd="([^"]+)"/gi),
        (m) => m[1],
      )
      if (pathDs.length === 0) return

      // Unwrap #qp-mark paths into a standalone SVG so SVGLoader parses all shapes + inner P-hole cleanly
      const standaloneSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264 264">${pathDs
        .map((d) => `<path d="${d}" />`)
        .join('')}</svg>`
      const parsed = new SVGLoader().parse(standaloneSvg)
      const shapes = parsed.paths.flatMap((p) => p.toShapes())
      if (shapes.length === 0) return

      const wallLogoSize = 8400
      const svgScale = wallLogoSize / 264

      const buildExtrudedLogoGeo = (
        depthWorld: number,
        bevelWorld: number,
        bevelSegments: number,
      ) => {
        const geo = new THREE.ExtrudeGeometry(shapes, {
          depth: depthWorld / svgScale,
          bevelEnabled: bevelWorld > 0,
          bevelThickness: bevelWorld / svgScale,
          bevelSize: bevelWorld / svgScale,
          bevelSegments,
          curveSegments: 24,
        })
        // Center #qp-mark around SVG viewBox center (132 - 11 = 121, 132 - 10 = 122)
        geo.translate(-121, -122, 0)
        // Rigid 180° X rotation flips SVG Y-down -> Three.js Y-up while keeping outward normals & winding
        geo.rotateX(Math.PI)
        geo.scale(svgScale, svgScale, svgScale)
        geo.computeBoundingBox()
        if (geo.boundingBox) {
          geo.translate(0, 0, -geo.boundingBox.min.z)
        }
        return geo
      }

      // 1. Soft colored LED wall-wash halos cast onto the plaster wall behind the lamps
      const haloPlaneSize = wallLogoSize * (512 / (512 - 96 * 2))
      const haloGeo = new THREE.PlaneGeometry(haloPlaneSize, haloPlaneSize)
      wallLogoDisposables.push(haloGeo)

      const lampSpecs: Array<{
        color: string
        litColor: string
        svgOffsetX: number
        svgOffsetY: number
        haloZ: number
        lampZ: number
        lightPos: [number, number, number]
      }> = [
        {
          color: '#00c8ff',
          litColor: '#7ae9ff',
          svgOffsetX: 5.8,
          svgOffsetY: 1.8,
          haloZ: 6,
          lampZ: 22,
          lightPos: [2150, -850, 260],
        },
        {
          color: '#ff2e63',
          litColor: '#ff7aa0',
          svgOffsetX: -5.8,
          svgOffsetY: -1.8,
          haloZ: 12,
          lampZ: 46,
          lightPos: [-2150, 850, 260],
        },
      ]

      // 2. Glowing 3D lamp layers (cyan & magenta chromatic layers behind the floating sign)
      const lampGeo = buildExtrudedLogoGeo(72, 16, 2)
      wallLogoDisposables.push(lampGeo)

      for (const spec of lampSpecs) {
        const ox = spec.svgOffsetX * svgScale
        const oy = -spec.svgOffsetY * svgScale

        const haloAsset = createWallLogoLampHaloTexture(
          THREE,
          pathDs,
          spec.color,
          onScheduleRender,
        )
        const haloMat = new THREE.MeshBasicMaterial({
          map: haloAsset.texture,
          transparent: true,
          opacity: 0.46,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
        const haloMesh = new THREE.Mesh(haloGeo, haloMat)
        haloMesh.position.set(ox, oy, spec.haloZ)
        wallLogoGroup.add(haloMesh)

        const lampMat = new THREE.MeshStandardMaterial({
          color: spec.litColor,
          emissive: spec.color,
          emissiveIntensity: 2.15,
          roughness: 0.18,
          metalness: 0.0,
        })
        const lampMesh = new THREE.Mesh(lampGeo, lampMat)
        lampMesh.position.set(ox, oy, spec.lampZ)
        wallLogoGroup.add(lampMesh)

        const lampLight = new THREE.PointLight(spec.color, 1.15, 14000, 0)
        lampLight.position.set(spec.lightPos[0], spec.lightPos[1], spec.lightPos[2])
        lampLight.castShadow = false
        wallLogoGroup.add(lampLight)

        wallLogoDisposables.push(
          haloAsset.texture,
          haloMat,
          lampMat,
          lampLight,
          { dispose: () => haloAsset.cancel() },
        )
      }

      // 3. First / front layer (#43d7aa) standing proud above the wall with 3D bevels & metallic sides
      const frontStandoffZ = 270
      const frontGeo = buildExtrudedLogoGeo(116, 16, 2)
      const frontFaceMat = new THREE.MeshStandardMaterial({
        color: '#2fc296',
        emissive: '#189672',
        emissiveIntensity: 0.14,
        roughness: 0.34,
        metalness: 0.08,
      })
      const frontSideMat = new THREE.MeshStandardMaterial({
        color: '#162233',
        roughness: 0.32,
        metalness: 0.72,
      })
      const frontMesh = new THREE.Mesh(frontGeo, [frontFaceMat, frontSideMat])
      frontMesh.position.set(0, 0, frontStandoffZ)
      frontMesh.castShadow = true
      frontMesh.receiveShadow = true
      wallLogoGroup.add(frontMesh)
      wallLogoDisposables.push(frontGeo, frontFaceMat, frontSideMat)

      // 4. Cylindrical metallic standoff pins & wall flanges supporting the raised front layer
      const pinGeo = new THREE.CylinderGeometry(44, 44, frontStandoffZ + 12, 16)
      pinGeo.rotateX(Math.PI / 2)
      const flangeGeo = new THREE.CylinderGeometry(74, 78, 22, 16)
      flangeGeo.rotateX(Math.PI / 2)
      const pinMat = new THREE.MeshStandardMaterial({
        color: '#1f2937',
        roughness: 0.3,
        metalness: 0.8,
      })
      wallLogoDisposables.push(pinGeo, flangeGeo, pinMat)

      const standoffSvgCoords: Array<[number, number]> = [
        [121, 22],
        [21, 122],
        [222, 122],
        [87, 130],
        [202, 220],
        [160, 123],
      ]
      for (const [sx, sy] of standoffSvgCoords) {
        const px = (sx - 121) * svgScale
        const py = -(sy - 122) * svgScale

        const pin = new THREE.Mesh(pinGeo, pinMat)
        pin.position.set(px, py, (frontStandoffZ + 12) / 2)
        pin.castShadow = true
        pin.receiveShadow = true
        wallLogoGroup.add(pin)

        const flange = new THREE.Mesh(flangeGeo, pinMat)
        flange.position.set(px, py, 11)
        flange.receiveShadow = true
        wallLogoGroup.add(flange)
      }

      markFocusSharp(wallLogoGroup)
      onScheduleRender?.()
    })
    .catch((err) => {
      console.warn('[scene3d] Failed to build 3D wall logo:', err)
    })

  // 2. Retail Shelving Units (steel uprights + wood shelf planks + under-shelf LED strips)
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#1f2937',
    roughness: 0.36,
    metalness: 0.72,
  })
  const shelfWoodTex = createWoodTexture(THREE)
  const shelfWoodMat = new THREE.MeshStandardMaterial({
    map: shelfWoodTex,
    roughness: 0.56,
    metalness: 0.05,
  })
  const ledChannelMat = new THREE.MeshStandardMaterial({
    color: '#27303f',
    roughness: 0.42,
    metalness: 0.65,
  })
  const ledDiffuserMat = new THREE.MeshStandardMaterial({
    color: '#fff7e8',
    emissive: '#ffdfa8',
    emissiveIntensity: 1.45,
    roughness: 0.25,
    metalness: 0.0,
  })
  const ledWashTex = createShelfLedWashTexture(THREE)
  const ledWashMat = new THREE.MeshBasicMaterial({
    map: ledWashTex,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  // Fake under-shelf LED light pool on the plank below (replaces 12 PointLights, which
  // made every lit surface in the whole scene evaluate a dozen extra lights per pixel)
  const lightPoolTex = createShelfLightPoolTexture(THREE)
  const lightPoolMat = new THREE.MeshBasicMaterial({
    map: lightPoolTex,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  disposables.push(
    steelMat,
    shelfWoodTex,
    shelfWoodMat,
    ledChannelMat,
    ledDiffuserMat,
    ledWashTex,
    ledWashMat,
    lightPoolTex,
    lightPoolMat,
  )

  const postSize = 80
  const railH = 56
  const railD = 32
  const plankW = SHELF_BAY_W - postSize
  const plankD = SHELF_DEPTH - 24
  const ledChannelW = plankW - 140
  const ledChannelD = 36
  const ledChannelH = 14
  const ledStripW = ledChannelW - 36
  const ledStripD = 20
  const ledStripH = 8
  const ledWashH = 820

  const postGeo = new THREE.BoxGeometry(postSize, SHELF_HEIGHT, postSize)
  const plankGeo = new THREE.BoxGeometry(plankW, SHELF_BOARD_THICKNESS, plankD)
  const railGeo = new THREE.BoxGeometry(plankW, railH, railD)
  const sideBarGeo = new THREE.BoxGeometry(36, 48, SHELF_DEPTH - postSize)
  const ledChannelGeo = new THREE.BoxGeometry(ledChannelW, ledChannelH, ledChannelD)
  const ledStripGeo = new THREE.BoxGeometry(ledStripW, ledStripH, ledStripD)
  const ledWashGeo = new THREE.PlaneGeometry(plankW - 40, ledWashH)
  const lightPoolGeo = new THREE.PlaneGeometry(plankW - 40, plankD - 30)
  // Lay flat facing up, bright edge (texture top) toward the shelf front (+Z)
  lightPoolGeo.rotateX(-Math.PI / 2)
  lightPoolGeo.rotateY(Math.PI)
  disposables.push(
    lightPoolGeo,
    postGeo,
    plankGeo,
    railGeo,
    sideBarGeo,
    ledChannelGeo,
    ledStripGeo,
    ledWashGeo,
  )

  const shelvingUnits: ShelvingUnitSpec[] = [
    {
      wall: 'back',
      bays: BACK_SHELF_BAYS,
      originX: 0,
      originZ: ROOM_BACK_Z,
      facingYaw: 0,
    },
    {
      wall: 'left',
      bays: SIDE_SHELF_BAYS,
      originX: -ROOM_HALF_W,
      originZ: 0,
      facingYaw: Math.PI / 2,
    },
    {
      wall: 'right',
      bays: SIDE_SHELF_BAYS,
      originX: ROOM_HALF_W,
      originZ: 0,
      facingYaw: -Math.PI / 2,
    },
  ]

  for (const unit of shelvingUnits) {
    const unitGroup = new THREE.Group()
    unitGroup.position.set(unit.originX, 0, unit.originZ)
    unitGroup.rotation.y = unit.facingYaw

    const totalW = unit.bays * SHELF_BAY_W
    const cosY = Math.cos(unit.facingYaw)
    const sinY = Math.sin(unit.facingYaw)

    // Vertical posts + side crossbars
    for (let i = 0; i <= unit.bays; i++) {
      const postX = -totalW / 2 + i * SHELF_BAY_W

      for (const postZ of [postSize / 2, SHELF_DEPTH - postSize / 2]) {
        const post = new THREE.Mesh(postGeo, steelMat)
        post.position.set(postX, SHELF_HEIGHT / 2, postZ)
        post.castShadow = true
        post.receiveShadow = true
        unitGroup.add(post)
      }

      for (const levelY of SHELF_LEVEL_YS) {
        const sideBar = new THREE.Mesh(sideBarGeo, steelMat)
        sideBar.position.set(
          postX,
          levelY - SHELF_BOARD_THICKNESS - 24,
          SHELF_DEPTH / 2,
        )
        sideBar.castShadow = true
        unitGroup.add(sideBar)
      }
    }

    // Shelf planks & slot metadata per bay and level
    for (let b = 0; b < unit.bays; b++) {
      const bayCenterX = -totalW / 2 + (b + 0.5) * SHELF_BAY_W

      for (let l = 0; l < SHELF_LEVEL_YS.length; l++) {
        const surfaceY = SHELF_LEVEL_YS[l]
        const nextLevelY =
          l + 1 < SHELF_LEVEL_YS.length
            ? SHELF_LEVEL_YS[l + 1] - SHELF_BOARD_THICKNESS
            : ROOM_HEIGHT
        const clearanceHeight = nextLevelY - surfaceY

        const plank = new THREE.Mesh(plankGeo, shelfWoodMat)
        plank.position.set(
          bayCenterX,
          surfaceY - SHELF_BOARD_THICKNESS / 2,
          SHELF_DEPTH / 2,
        )
        plank.castShadow = true
        plank.receiveShadow = true
        unitGroup.add(plank)
        staticSurfaceMeshes.push(plank)

        for (const railZ of [railD / 2 + 12, SHELF_DEPTH - railD / 2 - 12]) {
          const rail = new THREE.Mesh(railGeo, steelMat)
          rail.position.set(
            bayCenterX,
            surfaceY - SHELF_BOARD_THICKNESS - railH / 2,
            railZ,
          )
          rail.castShadow = true
          unitGroup.add(rail)
        }

        // Subtle under-shelf LED strip (aluminum profile + warm-white diffuser + soft wall wash)
        const ledY = surfaceY - SHELF_BOARD_THICKNESS
        const ledZ = SHELF_DEPTH - railD - 68

        const ledChannel = new THREE.Mesh(ledChannelGeo, ledChannelMat)
        ledChannel.position.set(bayCenterX, ledY - ledChannelH / 2, ledZ)
        unitGroup.add(ledChannel)

        const ledStrip = new THREE.Mesh(ledStripGeo, ledDiffuserMat)
        ledStrip.position.set(
          bayCenterX,
          ledY - ledChannelH - ledStripH / 2 + 2,
          ledZ,
        )
        unitGroup.add(ledStrip)

        const ledWash = new THREE.Mesh(ledWashGeo, ledWashMat)
        ledWash.position.set(bayCenterX, ledY - ledWashH / 2, 12)
        unitGroup.add(ledWash)

        // Warm light pool cast by the LED strip of the level above onto this plank
        if (l + 1 < SHELF_LEVEL_YS.length) {
          const lightPool = new THREE.Mesh(lightPoolGeo, lightPoolMat)
          lightPool.position.set(bayCenterX, surfaceY + 1.5, SHELF_DEPTH / 2)
          lightPool.renderOrder = 1
          unitGroup.add(lightPool)
        }

        const localZ = SHELF_DEPTH / 2
        shelfSlots.push({
          id: `${unit.wall}-bay${b}-lvl${l}`,
          wall: unit.wall,
          bayIndex: b,
          levelIndex: l,
          centerX: unit.originX + bayCenterX * cosY + localZ * sinY,
          surfaceY,
          centerZ: unit.originZ - bayCenterX * sinY + localZ * cosY,
          usableWidth: plankW - 80,
          usableDepth: plankD - 60,
          clearanceHeight,
          facingYaw: unit.facingYaw,
        })
      }
    }

    roomGroup.add(unitGroup)
  }

  // Sort slots in visual priority for automatic inventory placement
  const orderedSlots = [...shelfSlots].sort((a, b) => {
    const wallDiff = WALL_ORDER[a.wall] - WALL_ORDER[b.wall]
    if (wallDiff !== 0) return wallDiff
    const levelDiff = (LEVEL_ORDER[a.levelIndex] ?? 9) - (LEVEL_ORDER[b.levelIndex] ?? 9)
    if (levelDiff !== 0) return levelDiff
    if (a.wall === 'back') {
      return (BACK_BAY_ORDER[a.bayIndex] ?? a.bayIndex) - (BACK_BAY_ORDER[b.bayIndex] ?? b.bayIndex)
    }
    return a.bayIndex - b.bayIndex
  })

  // 3. Dynamic Inventory Boxes Container (populated gradually via iframe API)
  const boxesContainer = new THREE.Group()
  roomGroup.add(boxesContainer)

  let activeProducts: NormalizedProduct[] = []
  let activePlans: ProductPlan[] = []
  let activeSummary: ShelfProductSummary[] = []
  let renderGeneration = 0
  let disposed = false

  const productStates = new Map<string, ProductRenderState>()
  let cachedBoxSurfaceMeshes: Array<InstanceType<ThreeModule['Mesh']>> = []
  let surfacesDirty = false

  const pendingBoxTasks: PendingBoxTask[] = []
  let lastBoxSpawnMs = 0
  let lastSummaryEmitMs = 0
  let summaryDirty = false

  const imageCache = new Map<string, CachedProductImage>()
  const imageFetchQueue: string[] = []
  let activeImageFetches = 0

  const tapeMat = new THREE.MeshStandardMaterial({
    color: '#dec59d',
    roughness: 0.45,
    metalness: 0.04,
  })
  disposables.push(tapeMat)

  const disposeProductState = (productId: string) => {
    const st = productStates.get(productId)
    if (!st) return
    boxesContainer.remove(st.group)
    for (const d of st.disposables) {
      d.dispose()
    }
    productStates.delete(productId)
    surfacesDirty = true
  }

  const TABLE_STACK_SPOTS = [
    { x: 2750, z: TABLE_Z - 520 },
    { x: 1350, z: TABLE_Z - 520 },
    { x: -50, z: TABLE_Z - 520 },
    { x: -1450, z: TABLE_Z - 520 },
    { x: -2850, z: TABLE_Z - 520 },
  ] as const
  const TABLE_STACK_MAX_ITEMS = 3
  const TABLE_STACK_BASE_Y = TABLE_TOP_Y
  const TABLE_STACK_GAP_Y = 4

  const shelfBoxesById = new Map<string, ShelfBoxInstance>()
  const tableStacks: ShelfBoxInstance[][] = TABLE_STACK_SPOTS.map(() => [])
  let cachedInteractiveBoxMeshes: Array<InstanceType<ThreeModule['Mesh']>> = []
  let boxIdSeq = 0
  let lastAnimMs = 0

  const pickNextTableStackIndex = (): number => {
    // Fill stacks left-to-right (from counter right to left) up to TABLE_STACK_MAX_ITEMS each
    for (let i = 0; i < tableStacks.length; i++) {
      if (tableStacks[i].length < TABLE_STACK_MAX_ITEMS) {
        return i
      }
    }
    // If all stacks reached the soft cap, place on the shortest stack by height
    let bestIdx = 0
    let bestH = Infinity
    for (let i = 0; i < tableStacks.length; i++) {
      let h = 0
      for (const b of tableStacks[i]) h += b.dims.boxD + TABLE_STACK_GAP_Y
      if (h < bestH) {
        bestH = h
        bestIdx = i
      }
    }
    return bestIdx
  }

  const layoutTableStackTargets = (stackIndex?: number) => {
    const start = stackIndex !== undefined ? stackIndex : 0
    const end = stackIndex !== undefined ? stackIndex + 1 : tableStacks.length
    for (let s = start; s < end; s++) {
      const spot = TABLE_STACK_SPOTS[s]
      const stack = tableStacks[s]
      let stackY = TABLE_STACK_BASE_Y
      for (const box of stack) {
        box.tableStackIndex = s
        box.targetPos.set(
          spot.x + box.tableJitterX,
          stackY + box.dims.boxD / 2,
          spot.z + box.dims.boxH / 2 + box.tableJitterZ,
        )
        box.targetQuat.copy(box.tableQuat)
        box.animating = true
        stackY += box.dims.boxD + TABLE_STACK_GAP_Y
      }
    }
  }

  const removeProductBoxesFromStack = (productId: string) => {
    let stackChanged = false
    for (const stack of tableStacks) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].productId === productId) {
          stack.splice(i, 1)
          stackChanged = true
        }
      }
    }
    for (const [bid, box] of shelfBoxesById.entries()) {
      if (box.productId === productId) {
        shelfBoxesById.delete(bid)
      }
    }
    if (stackChanged) {
      layoutTableStackTargets()
    }
  }

  const disposeAllProductStates = () => {
    for (const id of [...productStates.keys()]) {
      disposeProductState(id)
    }
    shelfBoxesById.clear()
    for (const stack of tableStacks) stack.length = 0
    cachedBoxSurfaceMeshes = []
    cachedInteractiveBoxMeshes = []
    surfacesDirty = false
  }

  const rebuildBoxSurfaceCache = () => {
    if (!surfacesDirty) return
    const next: Array<InstanceType<ThreeModule['Mesh']>> = []
    const nextInteractive: Array<InstanceType<ThreeModule['Mesh']>> = []
    for (const st of productStates.values()) {
      for (const m of st.meshes) next.push(m)
      for (const m of st.interactiveMeshes) nextInteractive.push(m)
    }
    cachedBoxSurfaceMeshes = next
    cachedInteractiveBoxMeshes = nextInteractive
    surfacesDirty = false
  }

  const buildSummaryFromPlans = (): ShelfProductSummary[] => {
    return activePlans.map((plan) => {
      const st = productStates.get(plan.product.id)
      return {
        id: plan.product.id,
        sku: plan.product.sku,
        name: plan.product.name,
        stock: plan.product.stock,
        renderedBoxes: st?.renderedBoxes ?? 0,
        slotIds: st ? [...st.placedSlotIds] : [],
        aspectRatio: Number(plan.dims.aspect.toFixed(3)),
      }
    })
  }

  const emitSummaryNow = () => {
    activeSummary = buildSummaryFromPlans()
    summaryDirty = false
    onBoxesChanged?.(activeSummary)
  }

  const pumpImageQueue = () => {
    if (disposed) return
    while (
      activeImageFetches < MAX_CONCURRENT_IMAGE_FETCHES &&
      imageFetchQueue.length > 0
    ) {
      const url = imageFetchQueue.shift()!
      const entry = imageCache.get(url)
      if (!entry || entry.status !== 'queued') continue

      if (typeof Image === 'undefined') {
        entry.status = 'error'
        const cbs = entry.callbacks.splice(0, entry.callbacks.length)
        for (const cb of cbs) cb()
        continue
      }

      entry.status = 'loading'
      activeImageFetches++

      const img = new Image()
      img.crossOrigin = 'anonymous'
      const finishFetch = () => {
        activeImageFetches = Math.max(0, activeImageFetches - 1)
        const cbs = entry.callbacks.splice(0, entry.callbacks.length)
        if (!disposed) {
          for (const cb of cbs) cb()
          pumpImageQueue()
        }
      }

      img.onload = () => {
        const natW = img.naturalWidth || 256
        const natH = img.naturalHeight || 256
        const aspect = clamp(natW / natH, 0.35, 2.4)
        entry.aspectRatio = aspect
        entry.image = img
        entry.status = 'loaded'
        finishFetch()
      }

      img.onerror = () => {
        entry.status = 'error'
        finishFetch()
      }

      img.src = url
    }
  }

  const requestProductImage = (
    url: string,
    onSettled: () => void,
  ): CachedProductImage => {
    const existing = imageCache.get(url)
    if (existing) {
      if (existing.status === 'queued' || existing.status === 'loading') {
        existing.callbacks.push(onSettled)
      }
      return existing
    }

    const entry: CachedProductImage = {
      status: 'queued',
      aspectRatio: 1,
      image: null,
      callbacks: [onSettled],
    }
    imageCache.set(url, entry)
    imageFetchQueue.push(url)
    pumpImageQueue()
    return entry
  }

  const normalizeProduct = (
    raw: ShelfProductInput,
    idx: number,
  ): NormalizedProduct => {
    const id =
      raw.id !== undefined && raw.id !== null && String(raw.id).trim() !== ''
        ? String(raw.id).trim()
        : raw.sku?.trim() || `product-${idx}`
    const imageUrlRaw = raw.image ?? raw.imageUrl ?? raw.picture
    const imageUrl =
      typeof imageUrlRaw === 'string' && imageUrlRaw.trim()
        ? imageUrlRaw.trim()
        : undefined
    const stock =
      typeof raw.stock === 'number' && Number.isFinite(raw.stock)
        ? Math.max(0, Math.floor(raw.stock))
        : 0
    const rawAspect =
      typeof raw.imageAspectRatio === 'number' &&
      Number.isFinite(raw.imageAspectRatio) &&
      raw.imageAspectRatio > 0
        ? raw.imageAspectRatio
        : 1

    const cachedAspect = imageUrl ? imageCache.get(imageUrl)?.aspectRatio : undefined
    const price =
      typeof raw.price === 'number' || typeof raw.price === 'string'
        ? raw.price
        : undefined
    const priceCents =
      typeof raw.priceCents === 'number' && Number.isFinite(raw.priceCents)
        ? Math.round(raw.priceCents)
        : undefined
    const currency =
      typeof raw.currency === 'string' && raw.currency.trim()
        ? raw.currency.trim().toUpperCase()
        : undefined
    const priceText = formatShelfPrice(price, priceCents, currency)

    return {
      id,
      sku: typeof raw.sku === 'string' ? raw.sku.trim() : undefined,
      name:
        typeof raw.name === 'string'
          ? raw.name.trim()
          : typeof raw.title === 'string'
            ? raw.title.trim()
            : undefined,
      price,
      priceCents,
      currency,
      priceText,
      imageUrl,
      stock,
      slotId:
        typeof raw.slotId === 'string' && raw.slotId.trim()
          ? raw.slotId.trim()
          : undefined,
      wall:
        raw.wall === 'back' || raw.wall === 'left' || raw.wall === 'right'
          ? raw.wall
          : undefined,
      aspectRatio: cachedAspect ?? clamp(rawAspect, 0.35, 2.4),
      boxColor:
        typeof raw.boxColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.boxColor)
          ? raw.boxColor
          : '#c49a6c',
      maxVisible:
        typeof raw.maxVisible === 'number' &&
        Number.isFinite(raw.maxVisible) &&
        raw.maxVisible >= 0
          ? Math.floor(raw.maxVisible)
          : undefined,
    }
  }

  const enqueueProductBoxes = (plan: ProductPlan, generation: number) => {
    const { product, dims, slots } = plan
    const { boxW, boxH, boxD } = dims
    let idxInProduct = 0

    for (const { slot, count } of slots) {
      if (count <= 0) continue

      const layout = computeSlotLayoutCapacity(slot, boxW, boxH, boxD)
      const { cols, rows, stacks, gapX, gapZ, gapY } = layout
      const cosY = Math.cos(slot.facingYaw)
      const sinY = Math.sin(slot.facingYaw)

      let placedInSlot = 0
      for (let row = 0; row < rows && placedInSlot < count; row++) {
        const zLocal =
          rows === 1 ? 40 : (row === 0 ? 1 : -1) * ((boxD + gapZ) / 2)

        for (let stack = 0; stack < stacks && placedInSlot < count; stack++) {
          const remainingInLayer = Math.min(cols, count - placedInSlot)
          const layerWidth =
            remainingInLayer * boxW + (remainingInLayer - 1) * gapX

          for (let col = 0; col < remainingInLayer; col++) {
            const xLocal = -layerWidth / 2 + boxW / 2 + col * (boxW + gapX)
            const yWorld = slot.surfaceY + stack * (boxH + gapY)

            const seed =
              ((idxInProduct + 1) * 73856093) ^
              (product.id.charCodeAt(0) * 19349663)
            const yawJitter = (((seed & 0xff) / 255) - 0.5) * 0.05

            pendingBoxTasks.push({
              generation,
              plan,
              slotId: slot.id,
              worldX: slot.centerX + xLocal * cosY + zLocal * sinY,
              worldY: yWorld,
              worldZ: slot.centerZ - xLocal * sinY + zLocal * cosY,
              yaw: slot.facingYaw + yawJitter,
            })

            placedInSlot++
            idxInProduct++
          }
        }
      }
    }
    if (pendingBoxTasks.length > 0) {
      onScheduleRender?.()
    }
  }

  const createProductStateForPlan = (plan: ProductPlan): ProductRenderState => {
    const { product, dims } = plan
    const { boxW, boxH, boxD } = dims
    const group = new THREE.Group()
    boxesContainer.add(group)

    const cardboardMat = new THREE.MeshStandardMaterial({
      color: product.boxColor,
      roughness: 0.86,
      metalness: 0.02,
    })

    const cachedImg = product.imageUrl
      ? imageCache.get(product.imageUrl)
      : undefined
    const frontTex = createBoxFrontLabelTexture(THREE, {
      img: cachedImg?.status === 'loaded' ? cachedImg.image : null,
      aspect: dims.aspect,
      title: product.name ?? product.id,
      sku: product.sku,
      priceText: product.priceText,
    })

    const frontLabelMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.5,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })

    const boxGeo = new THREE.BoxGeometry(boxW, boxH, boxD)
    const topTapeGeo = new THREE.BoxGeometry(
      boxW + 4,
      6,
      Math.min(150, boxD * 0.28),
    )
    const labelGeo = new THREE.PlaneGeometry(boxW * 0.92, boxH * 0.92)

    let bottomBarcodeGeo: InstanceType<ThreeModule['PlaneGeometry']> | null = null
    let bottomBarcodeMat: InstanceType<ThreeModule['MeshStandardMaterial']> | null = null
    const stateDisposables: Disposable[] = [
      cardboardMat,
      frontLabelMat,
      frontTex,
      boxGeo,
      topTapeGeo,
      labelGeo,
    ]

    if (product.sku && product.sku.trim()) {
      const bottomTex = createBottomBarcodeTexture(THREE, product.sku.trim())
      const stickerW = Math.min(boxW * 0.43, boxD * 0.88)
      const stickerD = Math.min(boxD * 0.41, stickerW * 0.52)
      bottomBarcodeGeo = new THREE.PlaneGeometry(stickerW, stickerD)
      bottomBarcodeMat = new THREE.MeshStandardMaterial({
        map: bottomTex,
        roughness: 0.45,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
      stateDisposables.push(bottomTex, bottomBarcodeGeo, bottomBarcodeMat)
    }

    const st: ProductRenderState = {
      product,
      group,
      meshes: [],
      interactiveMeshes: [],
      boxIds: [],
      disposables: stateDisposables,
      boxGeo,
      topTapeGeo,
      labelGeo,
      bottomBarcodeGeo,
      cardboardMat,
      frontLabelMat,
      bottomBarcodeMat,
      dims,
      placedSlotIds: [],
      renderedBoxes: 0,
    }
    productStates.set(product.id, st)
    return st
  }

  const spawnOneBoxFromTask = (task: PendingBoxTask) => {
    const { plan } = task
    const { product, dims } = plan
    const { boxH, boxD } = dims

    let st = productStates.get(product.id)
    if (!st) {
      st = createProductStateForPlan(plan)
    }

    const boxId = `shelf-box-${++boxIdSeq}`
    const boxUserData = {
      kind: 'shelf-box' as const,
      shelfBoxId: boxId,
      productId: product.id,
    }

    const boxGroup = new THREE.Group()
    boxGroup.position.set(task.worldX, task.worldY, task.worldZ)
    const shelfQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, task.yaw, 0, 'YXZ'),
    )
    boxGroup.quaternion.copy(shelfQuat)
    boxGroup.userData = boxUserData

    const mesh = new THREE.Mesh(st.boxGeo, st.cardboardMat)
    mesh.position.set(0, boxH / 2, 0)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.userData = boxUserData
    boxGroup.add(mesh)

    const topTape = new THREE.Mesh(st.topTapeGeo, tapeMat)
    topTape.position.set(0, boxH + 2, 0)
    topTape.userData = boxUserData
    boxGroup.add(topTape)

    const frontLabel = new THREE.Mesh(st.labelGeo, st.frontLabelMat)
    frontLabel.position.set(0, boxH / 2, boxD / 2 + 2)
    frontLabel.userData = boxUserData
    boxGroup.add(frontLabel)

    let bottomBarcode: InstanceType<ThreeModule['Mesh']> | null = null
    if (st.bottomBarcodeGeo && st.bottomBarcodeMat) {
      bottomBarcode = new THREE.Mesh(st.bottomBarcodeGeo, st.bottomBarcodeMat)
      bottomBarcode.position.set(0, -2, 0)
      bottomBarcode.rotation.x = Math.PI / 2
      bottomBarcode.userData = boxUserData
      boxGroup.add(bottomBarcode)
    }

    const jitterSeed = ((boxIdSeq * 2654435761) >>> 0) / 0xffffffff
    const jitterSeed2 = (((boxIdSeq * 2246822519) ^ 0x5bd1e995) >>> 0) / 0xffffffff
    const tableYawJitter = (jitterSeed - 0.5) * 0.1
    const tableQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-Math.PI / 2, tableYawJitter, 0, 'YXZ'),
    )

    const boxInstance: ShelfBoxInstance = {
      boxId,
      productId: product.id,
      slotId: task.slotId,
      boxGroup,
      dims: { ...dims },
      shelfPos: new THREE.Vector3(task.worldX, task.worldY, task.worldZ),
      shelfQuat,
      tableQuat,
      tableJitterX: (jitterSeed - 0.5) * 44,
      tableJitterZ: (jitterSeed2 - 0.5) * 44,
      targetPos: new THREE.Vector3(task.worldX, task.worldY, task.worldZ),
      targetQuat: shelfQuat.clone(),
      onTable: false,
      tableStackIndex: -1,
      animating: false,
    }
    shelfBoxesById.set(boxId, boxInstance)

    markFocusSharp(boxGroup)
    st.group.add(boxGroup)
    st.meshes.push(mesh)
    st.interactiveMeshes.push(mesh, frontLabel, topTape)
    if (bottomBarcode) {
      st.interactiveMeshes.push(bottomBarcode)
    }
    st.boxIds.push(boxId)
    st.renderedBoxes++
    if (!st.placedSlotIds.includes(task.slotId)) {
      st.placedSlotIds.push(task.slotId)
    }

    surfacesDirty = true
    summaryDirty = true
  }

  const scheduleFullShelfSync = () => {
    renderGeneration++
    const currentGen = renderGeneration
    pendingBoxTasks.length = 0
    // Keep imageFetchQueue intact: clearing it stranded 'queued' cache entries forever
    // (never fetched, callbacks piling up on every resync). Instead drop the stale
    // callbacks — they are no-ops for older generations anyway.
    for (const entry of imageCache.values()) {
      if (entry.status === 'queued' || entry.status === 'loading') {
        entry.callbacks.length = 0
      }
    }
    disposeAllProductStates()

    if (activeProducts.length === 0) {
      activePlans = []
      emitSummaryNow()
      onScheduleRender?.()
      return
    }

    const usedSlotIds = new Set<string>()
    const plans: ProductPlan[] = []

    const findNextAvailableSlot = (wall?: ShelfWallId): ShelfSlot | undefined => {
      if (wall) {
        const wallSlot = orderedSlots.find(
          (s) => s.wall === wall && !usedSlotIds.has(s.id),
        )
        if (wallSlot) return wallSlot
      }
      return orderedSlots.find((s) => !usedSlotIds.has(s.id))
    }

    // Pass 1: Allocate primary shelf slot per in-stock product (skipping products beyond shelf capacity)
    for (const p of activeProducts) {
      const cachedAspect = p.imageUrl
        ? imageCache.get(p.imageUrl)?.aspectRatio
        : undefined
      if (cachedAspect !== undefined) {
        p.aspectRatio = cachedAspect
      }

      const dims = computeBoxDimensions(p.aspectRatio)
      const targetCount =
        p.maxVisible !== undefined
          ? Math.min(p.stock, p.maxVisible)
          : Math.min(p.stock, 48)

      const assignedSlots: Array<{ slot: ShelfSlot; count: number }> = []
      if (targetCount > 0) {
        const explicitSlot = p.slotId
          ? shelfSlots.find((s) => s.id === p.slotId && !usedSlotIds.has(s.id))
          : undefined
        const chosenSlot = explicitSlot ?? findNextAvailableSlot(p.wall)
        if (chosenSlot) {
          usedSlotIds.add(chosenSlot.id)
          const layout = computeSlotLayoutCapacity(
            chosenSlot,
            dims.boxW,
            dims.boxH,
            dims.boxD,
          )
          assignedSlots.push({
            slot: chosenSlot,
            count: Math.min(targetCount, layout.capacity),
          })
        }
      }

      plans.push({
        product: p,
        dims,
        slots: assignedSlots,
        targetCount,
      })
    }

    // Pass 2: Overflow remaining stock into spare empty slots if any remain
    let allocatedMore = true
    while (allocatedMore) {
      allocatedMore = false
      for (const plan of plans) {
        const placedSoFar = plan.slots.reduce((acc, s) => acc + s.count, 0)
        const remaining = plan.targetCount - placedSoFar
        if (remaining <= 0 || plan.product.slotId) continue
        const extraSlot = findNextAvailableSlot(plan.product.wall)
        if (!extraSlot) continue
        usedSlotIds.add(extraSlot.id)
        const layout = computeSlotLayoutCapacity(
          extraSlot,
          plan.dims.boxW,
          plan.dims.boxH,
          plan.dims.boxD,
        )
        plan.slots.push({
          slot: extraSlot,
          count: Math.min(remaining, layout.capacity),
        })
        allocatedMore = true
      }
    }

    activePlans = plans

    // Pass 3: Enqueue images (max 3 concurrent) & box spawn tasks (drip-fed in update())
    for (const plan of plans) {
      if (plan.slots.length === 0) continue

      const { product } = plan
      if (!product.imageUrl) {
        enqueueProductBoxes(plan, currentGen)
        continue
      }

      const cached = requestProductImage(product.imageUrl, () => {
        if (disposed || currentGen !== renderGeneration) return
        const entry = imageCache.get(product.imageUrl!)
        if (entry?.status === 'loaded') {
          product.aspectRatio = entry.aspectRatio
          plan.dims = computeBoxDimensions(entry.aspectRatio)
          // Recompute slot box counts for the true image aspect ratio
          let remaining = plan.targetCount
          for (const slotAlloc of plan.slots) {
            const layout = computeSlotLayoutCapacity(
              slotAlloc.slot,
              plan.dims.boxW,
              plan.dims.boxH,
              plan.dims.boxD,
            )
            slotAlloc.count = Math.min(remaining, layout.capacity)
            remaining -= slotAlloc.count
          }
        }
        enqueueProductBoxes(plan, currentGen)
      })

      if (cached.status === 'loaded' || cached.status === 'error') {
        if (cached.status === 'loaded') {
          product.aspectRatio = cached.aspectRatio
          plan.dims = computeBoxDimensions(cached.aspectRatio)
        }
        enqueueProductBoxes(plan, currentGen)
      }
    }

    activeSummary = buildSummaryFromPlans()
    if (pendingBoxTasks.length === 0 && activeImageFetches === 0) {
      emitSummaryNow()
    }
  }

  const toggleBoxOnTable = (
    hitObject: InstanceType<ThreeModule['Object3D']>,
  ): boolean => {
    let cur: InstanceType<ThreeModule['Object3D']> | null = hitObject
    let boxId: string | null = null
    while (cur) {
      if (typeof cur.userData?.shelfBoxId === 'string') {
        boxId = cur.userData.shelfBoxId
        break
      }
      cur = cur.parent
    }
    if (!boxId) return false
    const box = shelfBoxesById.get(boxId)
    if (!box) return false

    if (box.onTable) {
      const sIdx = box.tableStackIndex
      if (sIdx >= 0 && sIdx < tableStacks.length) {
        const stack = tableStacks[sIdx]
        const idx = stack.indexOf(box)
        if (idx >= 0) stack.splice(idx, 1)
      }
      box.onTable = false
      box.tableStackIndex = -1

      // Keep shelf column physically grounded: if a lower spot in the same column
      // belongs to another box currently on the table, claim that lowest open spot.
      let lowestOpenBox = box
      for (const other of shelfBoxesById.values()) {
        if (
          other !== box &&
          other.onTable &&
          other.productId === box.productId &&
          other.slotId === box.slotId &&
          Math.hypot(
            other.shelfPos.x - box.shelfPos.x,
            other.shelfPos.z - box.shelfPos.z,
          ) < 40 &&
          other.shelfPos.y < lowestOpenBox.shelfPos.y
        ) {
          lowestOpenBox = other
        }
      }
      if (lowestOpenBox !== box) {
        const tmpPos = box.shelfPos.clone()
        const tmpQuat = box.shelfQuat.clone()
        box.shelfPos.copy(lowestOpenBox.shelfPos)
        box.shelfQuat.copy(lowestOpenBox.shelfQuat)
        lowestOpenBox.shelfPos.copy(tmpPos)
        lowestOpenBox.shelfQuat.copy(tmpQuat)
      }

      box.targetPos.copy(box.shelfPos)
      box.targetQuat.copy(box.shelfQuat)
      box.animating = true
      if (sIdx >= 0 && sIdx < tableStacks.length) {
        layoutTableStackTargets(sIdx)
      }
    } else {
      // Unstack from the top of this shelf column so boxes never float
      let topBox = box
      for (const other of shelfBoxesById.values()) {
        if (
          !other.onTable &&
          other.slotId === box.slotId &&
          Math.hypot(
            other.shelfPos.x - box.shelfPos.x,
            other.shelfPos.z - box.shelfPos.z,
          ) < 40 &&
          other.shelfPos.y > topBox.shelfPos.y
        ) {
          topBox = other
        }
      }
      const nextStackIdx = pickNextTableStackIndex()
      topBox.onTable = true
      topBox.tableStackIndex = nextStackIdx
      tableStacks[nextStackIdx].push(topBox)
      layoutTableStackTargets(nextStackIdx)
    }
    onScheduleRender?.()
    return true
  }

  const update = (nowMs: number): boolean => {
    if (disposed) return false

    // Smoothly animate boxes moving between shelf slots and the tabletop stack
    const dtSec =
      lastAnimMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - lastAnimMs) / 1000)) : 0.016
    lastAnimMs = nowMs
    const alpha = 1 - Math.exp(-12 * dtSec)
    let anyAnimating = false
    for (const box of shelfBoxesById.values()) {
      if (!box.animating) continue
      anyAnimating = true
      box.boxGroup.position.lerp(box.targetPos, alpha)
      box.boxGroup.quaternion.slerp(box.targetQuat, alpha)
      if (
        box.boxGroup.position.distanceToSquared(box.targetPos) < 0.25 &&
        1 - Math.abs(box.boxGroup.quaternion.dot(box.targetQuat)) < 0.0001
      ) {
        box.boxGroup.position.copy(box.targetPos)
        box.boxGroup.quaternion.copy(box.targetQuat)
        box.animating = false
      }
    }

    if (pendingBoxTasks.length === 0) {
      if (summaryDirty && nowMs - lastSummaryEmitMs >= SUMMARY_EMIT_INTERVAL_MS) {
        lastSummaryEmitMs = nowMs
        emitSummaryNow()
      }
      return anyAnimating
    }

    if (nowMs - lastBoxSpawnMs < BOX_SPAWN_INTERVAL_MS) {
      return true
    }

    let spawned = false
    while (pendingBoxTasks.length > 0) {
      const task = pendingBoxTasks.shift()!
      if (task.generation !== renderGeneration) continue
      spawnOneBoxFromTask(task)
      lastBoxSpawnMs = nowMs
      spawned = true
      break
    }

    if (
      summaryDirty &&
      (pendingBoxTasks.length === 0 ||
        nowMs - lastSummaryEmitMs >= SUMMARY_EMIT_INTERVAL_MS)
    ) {
      lastSummaryEmitMs = nowMs
      emitSummaryNow()
    }
    return anyAnimating || spawned || pendingBoxTasks.length > 0
  }

  const setProducts = (products: ShelfProductInput[]): ShelfProductSummary[] => {
    activeProducts = products.map((p, idx) => normalizeProduct(p, idx))
    scheduleFullShelfSync()
    return activeSummary
  }

  const upsertProduct = (
    raw: Partial<ShelfProductInput> & { id: string | number },
  ): ShelfProductSummary[] => {
    const idStr = String(raw.id).trim()
    if (!idStr) return activeSummary
    const idx = activeProducts.findIndex((p) => p.id === idStr)
    if (idx >= 0) {
      const prev = activeProducts[idx]
      const merged: ShelfProductInput = {
        id: prev.id,
        sku: raw.sku ?? prev.sku,
        name: raw.name ?? raw.title ?? prev.name,
        price: raw.price !== undefined ? raw.price : prev.price,
        priceCents: raw.priceCents !== undefined ? raw.priceCents : prev.priceCents,
        currency: raw.currency ?? prev.currency,
        image: raw.image ?? raw.imageUrl ?? raw.picture ?? prev.imageUrl,
        stock: raw.stock !== undefined ? raw.stock : prev.stock,
        slotId: raw.slotId ?? prev.slotId,
        wall: raw.wall ?? prev.wall,
        imageAspectRatio: raw.imageAspectRatio ?? prev.aspectRatio,
        boxColor: raw.boxColor ?? prev.boxColor,
        maxVisible: raw.maxVisible ?? prev.maxVisible,
      }
      const nextProd = normalizeProduct(merged, idx)
      activeProducts[idx] = nextProd

      // Fast path: if this product already has an assigned plan and same image/slot/wall,
      // rebuild ONLY this single product instead of the entire room!
      const existingPlan = activePlans.find((pl) => pl.product.id === idStr)
      if (
        existingPlan &&
        existingPlan.slots.length > 0 &&
        prev.imageUrl === nextProd.imageUrl &&
        prev.slotId === nextProd.slotId &&
        prev.wall === nextProd.wall &&
        prev.boxColor === nextProd.boxColor &&
        existingPlan.slots.length === 1
      ) {
        const slot = existingPlan.slots[0].slot
        const dims = computeBoxDimensions(nextProd.aspectRatio)
        const targetCount =
          nextProd.maxVisible !== undefined
            ? Math.min(nextProd.stock, nextProd.maxVisible)
            : Math.min(nextProd.stock, 48)
        const layout = computeSlotLayoutCapacity(slot, dims.boxW, dims.boxH, dims.boxD)

        if (targetCount > 0 && targetCount <= layout.capacity) {
          existingPlan.product = nextProd
          existingPlan.dims = dims
          existingPlan.targetCount = targetCount
          existingPlan.slots[0].count = targetCount

          // Remove any pending tasks for this product and rebuild just its boxes
          for (let i = pendingBoxTasks.length - 1; i >= 0; i--) {
            if (pendingBoxTasks[i].plan.product.id === idStr) {
              pendingBoxTasks.splice(i, 1)
            }
          }
          removeProductBoxesFromStack(idStr)
          disposeProductState(idStr)
          enqueueProductBoxes(existingPlan, renderGeneration)
          activeSummary = buildSummaryFromPlans()
          return activeSummary
        }
      }
    } else {
      activeProducts.push(
        normalizeProduct({ stock: 0, ...raw, id: idStr }, activeProducts.length),
      )
    }

    scheduleFullShelfSync()
    return activeSummary
  }

  const clearProducts = () => {
    activeProducts = []
    scheduleFullShelfSync()
  }

  const getProductsSnapshot = (): ShelfProductInput[] =>
    activeProducts.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      price: p.price,
      priceCents: p.priceCents,
      currency: p.currency,
      image: p.imageUrl,
      stock: p.stock,
      slotId: p.slotId,
      wall: p.wall,
      imageAspectRatio: p.aspectRatio,
      boxColor: p.boxColor,
      maxVisible: p.maxVisible,
    }))

  const exportCachedProductImages = async (): Promise<Record<string, Blob>> => {
    const out: Record<string, Blob> = {}
    for (const [url, entry] of imageCache.entries()) {
      if (url.startsWith('blob:') || url.startsWith('data:')) continue
      if (entry.status !== 'loaded' || !entry.image) continue
      const img = entry.image
      const maxDim = 512
      const aspect = entry.aspectRatio || 1
      const w = aspect >= 1 ? maxDim : Math.max(96, Math.round(maxDim * aspect))
      const h = aspect >= 1 ? Math.max(96, Math.round(maxDim / aspect)) : maxDim
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) continue
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(img, 0, 0, w, h)
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/webp', 0.86)
      })
      if (blob) {
        out[url] = blob
      }
    }
    return out
  }

  const flushPendingNow = () => {
    while (pendingBoxTasks.length > 0) {
      const task = pendingBoxTasks.shift()!
      if (task.generation !== renderGeneration) continue
      spawnOneBoxFromTask(task)
    }
    if (summaryDirty) {
      emitSummaryNow()
    }
  }

  markFocusSharp(roomGroup)
  webglScene.add(roomGroup)

  disposables.push({
    dispose: () => {
      disposed = true
      pendingBoxTasks.length = 0
      imageFetchQueue.length = 0
      disposeAllProductStates()
      imageCache.clear()
    },
  })

  return {
    roomGroup,
    wallAndShelfSurfaceMeshes: staticSurfaceMeshes,
    getBoxSurfaceMeshes: () => {
      rebuildBoxSurfaceCache()
      return cachedBoxSurfaceMeshes
    },
    getInteractiveBoxTargets: () => {
      rebuildBoxSurfaceCache()
      return cachedInteractiveBoxMeshes
    },
    toggleBoxOnTable,
    getTableBoxCount: () => tableStacks.reduce((sum, s) => sum + s.length, 0),
    shelfSlots,
    update,
    setProducts,
    upsertProduct,
    clearProducts,
    getSummary: () => activeSummary,
    getProductsSnapshot,
    exportCachedProductImages,
    flushPendingNow,
  }
}
