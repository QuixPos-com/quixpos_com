import {
  ARENA_HALF,
  BACK_SHELF_BAYS,
  DRAWER_X,
  EYE_HEIGHT,
  PLAYER_RADIUS,
  ROOM_BACK_Z,
  ROOM_FRONT_Z,
  ROOM_HALF_W,
  SHELF_BAY_W,
  SHELF_DEPTH,
  SIDE_SHELF_BAYS,
  SPAWN_PITCH,
  SPAWN_POS,
  SPAWN_YAW,
  TABLET_Z,
  TABLE_D,
  TABLE_W,
  TABLE_Z,
  TILT_ANGLE,
} from './config'
import type {
  CameraTween,
  FocusViewId,
  SceneRuntimeState,
  TabletInstance,
  ThreeModule,
} from './types'

export function resolveTableCollision(px: number, pz: number): [number, number] {
  const halfW = TABLE_W / 2 + PLAYER_RADIUS
  const halfD = TABLE_D / 2 + PLAYER_RADIUS
  if (Math.abs(px) < halfW && Math.abs(pz - TABLE_Z) < halfD) {
    const overlapX = halfW - Math.abs(px)
    const overlapZ = halfD - Math.abs(pz - TABLE_Z)
    if (overlapX < overlapZ) {
      px = px >= 0 ? halfW : -halfW
    } else {
      pz = pz >= TABLE_Z ? TABLE_Z + halfD : TABLE_Z - halfD
    }
  }

  // Room wall & shelving bounds
  const sideShelfHalfSpan = (SIDE_SHELF_BAYS * SHELF_BAY_W) / 2 + PLAYER_RADIUS
  const backShelfHalfSpan = (BACK_SHELF_BAYS * SHELF_BAY_W) / 2 + PLAYER_RADIUS

  const maxAbsX =
    Math.abs(pz) < sideShelfHalfSpan
      ? ROOM_HALF_W - SHELF_DEPTH - PLAYER_RADIUS
      : ROOM_HALF_W - PLAYER_RADIUS
  const minZ =
    Math.abs(px) < backShelfHalfSpan
      ? ROOM_BACK_Z + SHELF_DEPTH + PLAYER_RADIUS
      : ROOM_BACK_Z + PLAYER_RADIUS
  const maxZ = ROOM_FRONT_Z - PLAYER_RADIUS

  px = Math.max(-Math.min(ARENA_HALF, maxAbsX), Math.min(ARENA_HALF, maxAbsX, px))
  pz = Math.max(Math.max(-ARENA_HALF, minZ), Math.min(ARENA_HALF, maxZ, pz))
  return [px, pz]
}

function frameBoxPose(
  THREE: ThreeModule,
  cameraFov: number,
  stageWidth: number,
  stageHeight: number,
  centerX: number,
  centerY: number,
  centerZ: number,
  boxW: number,
  boxH: number,
  minDist: number,
  fillV = 0.72,
  fillH = 0.78,
  yaw = 0,
) {
  const fovRad = THREE.MathUtils.degToRad(cameraFov)
  const halfV = Math.tan(fovRad / 2)
  const aspect = Math.max(0.5, stageWidth / Math.max(1, stageHeight))
  const dVert = boxH / 2 / (fillV * halfV)
  const dHoriz = boxW / 2 / (fillH * aspect * halfV)
  const dy = EYE_HEIGHT - centerY
  const minClearZ = TABLE_Z + TABLE_D / 2 + PLAYER_RADIUS + 10
  const cosYaw = Math.max(0.25, Math.cos(yaw))
  const minHorizForTable = Math.max(0, (minClearZ - centerZ) / cosYaw)
  const minDistForTable = Math.hypot(minHorizForTable, dy)
  const dist = Math.max(dVert, dHoriz, minDist, minDistForTable, Math.abs(dy) * 1.15)
  const horizDist = Math.sqrt(Math.max(1, dist * dist - dy * dy))
  const pitch = -Math.atan2(dy, horizDist)
  return {
    x: centerX + Math.sin(yaw) * horizDist,
    y: EYE_HEIGHT,
    z: centerZ + Math.cos(yaw) * horizDist,
    yaw,
    pitch,
  }
}

export function getViewCameraPose(
  THREE: ThreeModule,
  cameraFov: number,
  stageWidth: number,
  stageHeight: number,
  view: FocusViewId,
) {
  if (view === 'total') {
    return {
      x: SPAWN_POS.x,
      y: SPAWN_POS.y,
      z: SPAWN_POS.z,
      yaw: SPAWN_YAW,
      pitch: SPAWN_PITCH,
    }
  }

  if (view === 'left') {
    // Frames 27" 16:9 widescreen Büro monitor (-3694..-1226) + Zebra ZD420 shipping label printer (-1114..-574)
    return frameBoxPose(
      THREE,
      cameraFov,
      stageWidth,
      stageHeight,
      -2140,
      3760,
      TABLE_Z + 960,
      3140,
      1580,
      1500,
      0.74,
      0.82,
    )
  }

  if (view === 'center') {
    // Frame Kasse (POS) up close at eye level while angled slightly right so Kunde stays mostly in view
    const aspect = Math.max(0.5, stageWidth / Math.max(1, stageHeight))
    const aspectScale = Math.min(1.6, Math.max(1, 1.55 / aspect))
    const anchorX = 180
    const anchorY = 3750
    const anchorZ = TABLET_Z
    const yaw = -0.29
    const dy = EYE_HEIGHT - anchorY
    const minClearZ = TABLE_Z + TABLE_D / 2 + PLAYER_RADIUS + 10
    const minHoriz = Math.max(0, (minClearZ - anchorZ) / Math.cos(yaw))
    const dist = Math.max(1760 * aspectScale, Math.hypot(minHoriz, dy))
    const horizDist = Math.sqrt(Math.max(1, dist * dist - dy * dy))
    const pitch = -Math.atan2(dy, horizDist)
    return {
      x: anchorX + Math.sin(yaw) * horizDist,
      y: EYE_HEIGHT,
      z: anchorZ + Math.cos(yaw) * horizDist,
      yaw,
      pitch,
    }
  }

  if (view === 'right') {
    // Frames Kundendisplay + SumUp Solo + Epson TM-m30III + Inateck BCST-70 scanner, slightly pulled back and angled left
    return frameBoxPose(
      THREE,
      cameraFov,
      stageWidth,
      stageHeight,
      2090,
      3420,
      TABLE_Z + 950,
      2360,
      980,
      2050,
      0.56,
      0.66,
      0.2,
    )
  }

  if (view === 'drawer') {
    // High eye-level view looking steeply down into the open under-table cash drawer (Euro notes, coins & button)
    return frameBoxPose(
      THREE,
      cameraFov,
      stageWidth,
      stageHeight,
      DRAWER_X,
      2660,
      TABLE_Z + 1920,
      1540,
      1120,
      2550,
      0.66,
      0.76,
    )
  }

  return {
    x: SPAWN_POS.x,
    y: SPAWN_POS.y,
    z: SPAWN_POS.z,
    yaw: SPAWN_YAW,
    pitch: SPAWN_PITCH,
  }
}

export function getTabletFullscreenPose(
  THREE: ThreeModule,
  cameraFov: number,
  stageWidth: number,
  stageHeight: number,
  tablet: TabletInstance,
) {
  const fovRad = THREE.MathUtils.degToRad(cameraFov)
  const halfV = Math.tan(fovRad / 2)
  const aspect = Math.max(0.5, stageWidth / Math.max(1, stageHeight))

  // Frame the full tablet (screen + bezel + bottom buttons) closely and straight-on
  const fillV = 0.88
  const fillH = 0.92
  const dVert = tablet.tabletH / 2 / (fillV * halfV)
  const dHoriz = tablet.tabletW / 2 / (fillH * aspect * halfV)
  const dist = Math.max(dVert, dHoriz, 240)

  // Position camera strictly along the tilted screen's outward surface normal
  const tilt = tablet.spec.tiltAngle ?? TILT_ANGLE
  const normalY = -Math.sin(tilt)
  const normalZ = Math.cos(tilt)
  const screenWorldPos = new THREE.Vector3()
  tablet.cutoutMesh.getWorldPosition(screenWorldPos)

  return {
    x: screenWorldPos.x,
    y: screenWorldPos.y + normalY * dist,
    z: screenWorldPos.z + normalZ * dist,
    yaw: 0,
    pitch: tilt,
  }
}

export function createCameraTween(
  fromPos: { x: number; y: number; z: number },
  fromYaw: number,
  fromPitch: number,
  toX: number,
  toY: number,
  toZ: number,
  toYaw: number,
  toPitch: number,
  duration = 0.46,
): CameraTween {
  let deltaYaw = (toYaw - fromYaw) % (Math.PI * 2)
  if (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2
  if (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2
  return {
    fromX: fromPos.x,
    fromY: fromPos.y,
    fromZ: fromPos.z,
    fromYaw,
    fromPitch,
    toX,
    toY,
    toZ,
    toYaw: fromYaw + deltaYaw,
    toPitch,
    elapsed: 0,
    duration,
  }
}

export function stepCameraTween(
  state: SceneRuntimeState,
  camera: InstanceType<ThreeModule['PerspectiveCamera']>,
  dt: number,
) {
  const tween = state.cameraTween
  if (!tween) return
  tween.elapsed += dt
  const p = Math.min(1, tween.elapsed / tween.duration)
  const ease = 1 - Math.pow(1 - p, 3)
  camera.position.set(
    tween.fromX + (tween.toX - tween.fromX) * ease,
    tween.fromY + (tween.toY - tween.fromY) * ease,
    tween.fromZ + (tween.toZ - tween.fromZ) * ease,
  )
  state.yaw = tween.fromYaw + (tween.toYaw - tween.fromYaw) * ease
  state.pitch = tween.fromPitch + (tween.toPitch - tween.fromPitch) * ease
  state.targetYaw = state.yaw
  state.targetPitch = state.pitch
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ')
  if (p >= 1) {
    state.cameraTween = null
  }
}

export function getCursorProximity(
  obj: InstanceType<ThreeModule['Object3D']>,
  radiusPx: number,
  state: SceneRuntimeState,
  stageEl: HTMLElement,
  camera: InstanceType<ThreeModule['PerspectiveCamera']>,
  tmpProjVec: InstanceType<ThreeModule['Vector3']>,
  /** Optional per-frame cached stage rect (avoids repeated forced layouts) */
  cachedRect?: DOMRect,
) {
  if (!state.pointerLocked && (state.lastMouseX < 0 || state.lastMouseY < 0)) {
    return 0
  }
  const rect = cachedRect ?? stageEl.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return 0
  const mx = state.pointerLocked ? rect.width / 2 : state.lastMouseX - rect.left
  const my = state.pointerLocked ? rect.height / 2 : state.lastMouseY - rect.top
  obj.getWorldPosition(tmpProjVec)
  tmpProjVec.project(camera)
  if (tmpProjVec.z <= -1 || tmpProjVec.z >= 1) return 0
  const sx = (tmpProjVec.x * 0.5 + 0.5) * rect.width
  const sy = (-tmpProjVec.y * 0.5 + 0.5) * rect.height
  const dist = Math.hypot(mx - sx, my - sy)
  const t = Math.max(0, 1 - dist / radiusPx)
  return t * t * (3 - 2 * t)
}
