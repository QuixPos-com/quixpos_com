import {
  createCameraTween,
  getTabletFullscreenPose,
  getViewCameraPose,
} from './cameraPhysics'
import {
  SPAWN_PITCH,
  SPAWN_POS,
  SPAWN_YAW,
  STICK_CURVE_EXP,
  STICK_DEADZONE,
  STICK_MAX_R,
  STICK_MOVE_SENSITIVITY,
} from './config'
import { PLATE_HIT_LAYER } from './models/stationLoupes'
import type {
  FocusViewId,
  HeldItemMode,
  SceneCallbacks,
  SceneRuntimeState,
  TabletInstance,
  ThreeModule,
  TouchStickRefs,
} from './types'

export interface InputControllerParams {
  stageEl: HTMLDivElement
  THREE: ThreeModule
  camera: InstanceType<ThreeModule['PerspectiveCamera']>
  raycaster: InstanceType<ThreeModule['Raycaster']>
  state: SceneRuntimeState
  tabletInstances: TabletInstance[]
  plateTargets: Array<InstanceType<ThreeModule['Mesh']>>
  drawerTargets: Array<InstanceType<ThreeModule['Mesh']>>
  powerTargets: Array<InstanceType<ThreeModule['Mesh']>>
  fullscreenTargets: Array<InstanceType<ThreeModule['Mesh']>>
  zebraTargets: Array<InstanceType<ThreeModule['Mesh']>>
  scannerTargets: Array<InstanceType<ThreeModule['Mesh']>>
  scannerDockTargets: Array<InstanceType<ThreeModule['Mesh']>>
  getZebraLabelTargets: () => Array<InstanceType<ThreeModule['Mesh']>>
  getShelfBoxTargets?: () => Array<InstanceType<ThreeModule['Mesh']>>
  toggleShelfBox?: (
    target: InstanceType<ThreeModule['Object3D']>,
  ) => boolean
  getHeldMode: () => HeldItemMode
  canPlaceHeldLabel: () => boolean
  pickUpZebraLabel: (
    target: InstanceType<ThreeModule['Object3D']> | string,
  ) => boolean
  placeHeldLabel: (clientX?: number, clientY?: number) => boolean
  rotateHeldLabel: () => void
  cancelHeldItem: () => void
  pickUpScanner: () => void
  putDownScanner: () => void
  toggleScanner: () => void
  triggerScannerPulse: () => void
  stickRefs: TouchStickRefs
  callbacks: SceneCallbacks
  toggleCashDrawer: () => void
  ensureCashDrawerOpen: () => void
  reloadTablet: (tabletId: string) => void
  openZebraReelPicker: () => void
  onActivity?: () => void
}

const MAX_POSE_HISTORY = 20
const DEFAULT_ZOOM_FOV = 58
const DEFAULT_ZOOM_NORM = (70 - DEFAULT_ZOOM_FOV) / (70 - 22)
const ZOOM_KNOB_TRAVEL_PX = 28

export function attachInputController({
  stageEl,
  THREE,
  camera,
  raycaster,
  state,
  tabletInstances,
  plateTargets,
  drawerTargets,
  powerTargets,
  fullscreenTargets,
  zebraTargets,
  scannerTargets,
  scannerDockTargets,
  getZebraLabelTargets,
  getShelfBoxTargets,
  toggleShelfBox,
  getHeldMode,
  canPlaceHeldLabel,
  pickUpZebraLabel,
  placeHeldLabel,
  rotateHeldLabel,
  cancelHeldItem,
  pickUpScanner,
  putDownScanner,
  toggleScanner,
  triggerScannerPulse,
  stickRefs,
  callbacks,
  toggleCashDrawer,
  ensureCashDrawerOpen,
  reloadTablet,
  openZebraReelPicker,
  onActivity,
}: InputControllerParams) {
  let disposed = false
  let leftNavHeld = false
  let rightNavHeld = false
  let activeNavMode: 'move' | 'look' | null = null
  let externalLooking = false
  let suppressNextContextMenu = false
  let abortedHoldPointerLock = false
  let pointerLockEnteredAt = 0
  let pointerLockSkipFirstMove = false
  let mouseDownOnStage = false
  let mouseDownStartX = 0
  let mouseDownStartY = 0
  let mouseDragged = false
  let lastDragX = 0
  let lastDragY = 0
  let mouseStickMode: 'move' | 'aim' | 'zoom' | null = null

  let hoveredTabletId: string | null = null
  let pointerOverHud = false
  let hasPointerActivity = false
  let lastTouchTime = 0
  let moveTouchId: number | null = null
  let aimTouchId: number | null = null
  let zoomTouchId: number | null = null
  let tapTouchId: number | null = null
  let tapStartX = 0
  let tapStartY = 0

  const pointerNdc = new THREE.Vector2(0, 0)
  const plateRaycaster = new THREE.Raycaster()
  plateRaycaster.layers.set(PLATE_HIT_LAYER)
  const cleanupFns: Array<() => void> = []

  for (const t of tabletInstances) {
    const onEnter = () => {
      if (getHeldMode() !== 'none') return
      hoveredTabletId = t.spec.id
      hasPointerActivity = true
      state.lastMouseX = -9999
      state.lastMouseY = -9999
      onActivity?.()
    }
    const onLeave = () => {
      if (hoveredTabletId === t.spec.id) {
        hoveredTabletId = null
        onActivity?.()
      }
    }
    t.wrapperEl.addEventListener('pointerenter', onEnter)
    t.wrapperEl.addEventListener('pointermove', onEnter)
    t.wrapperEl.addEventListener('pointerleave', onLeave)
    cleanupFns.push(() => {
      t.wrapperEl.removeEventListener('pointerenter', onEnter)
      t.wrapperEl.removeEventListener('pointermove', onEnter)
      t.wrapperEl.removeEventListener('pointerleave', onLeave)
    })
  }

  const setActiveView = (view: FocusViewId | null) => {
    state.activeView = view
    callbacks.onActiveViewChange(view)
  }

  const setFullscreenTabletId = (tabletId: string | null) => {
    if (state.fullscreenTabletId === tabletId) return
    state.fullscreenTabletId = tabletId
    callbacks.onFullscreenTabletChange?.(tabletId)
  }

  const isFocusedWithBlur = () =>
    (state.activeView !== null && state.activeView !== 'total') ||
    state.fullscreenTabletId !== null

  const clearActiveFocusForFreeMove = () => {
    setFullscreenTabletId(null)
    if (state.activeView !== null) {
      setActiveView(null)
    }
    onActivity?.()
  }

  const pushCurrentPoseToHistory = () => {
    const cur = {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      yaw: state.yaw,
      pitch: state.pitch,
      activeView: state.activeView,
      fullscreenTabletId: state.fullscreenTabletId,
    }
    const last = state.poseHistory[state.poseHistory.length - 1]
    if (
      last &&
      Math.hypot(last.x - cur.x, last.y - cur.y, last.z - cur.z) < 25 &&
      Math.abs(last.yaw - cur.yaw) < 0.02 &&
      Math.abs(last.pitch - cur.pitch) < 0.02
    ) {
      return
    }
    state.poseHistory.push(cur)
    if (state.poseHistory.length > MAX_POSE_HISTORY) {
      state.poseHistory.shift()
    }
  }

  const setZoomFromClientY = (clientY: number) => {
    const ctrlEl = stickRefs.zoomCtrlRef.current
    if (!ctrlEl) return
    const rect = ctrlEl.getBoundingClientRect()
    const cy = rect.top + rect.height * 0.5
    const dy = clientY - cy
    const norm = Math.max(
      0,
      Math.min(1, 0.5 - dy / (ZOOM_KNOB_TRAVEL_PX * 2)),
    )
    state.targetZoomNorm = norm
  }

  const adjustZoom = (deltaNorm: number) => {
    state.targetZoomNorm = Math.max(
      0,
      Math.min(1, state.targetZoomNorm + deltaNorm),
    )
  }

  const resetZoom = () => {
    state.targetZoomNorm = DEFAULT_ZOOM_NORM
  }

  const navigateToFocusView = (view: FocusViewId) => {
    resetZoom()
    const pose = getViewCameraPose(
      THREE,
      DEFAULT_ZOOM_FOV,
      stageEl.clientWidth,
      stageEl.clientHeight,
      view,
    )

    const distToTarget = Math.hypot(
      camera.position.x - pose.x,
      camera.position.y - pose.y,
      camera.position.z - pose.z,
    )
    if (
      distToTarget > 25 ||
      Math.abs(state.yaw - pose.yaw) > 0.02 ||
      Math.abs(state.pitch - pose.pitch) > 0.02
    ) {
      pushCurrentPoseToHistory()
    }

    if (view === 'drawer') {
      ensureCashDrawerOpen()
    }

    setFullscreenTabletId(null)
    setActiveView(view)
    if (getHeldMode() === 'none') {
      stageEl.style.cursor = ''
    }
    state.velX = 0
    state.velZ = 0

    if (document.pointerLockElement === stageEl) {
      document.exitPointerLock()
    }

    state.cameraTween = createCameraTween(
      camera.position,
      state.yaw,
      state.pitch,
      pose.x,
      pose.y,
      pose.z,
      pose.yaw,
      pose.pitch,
    )
    state.targetYaw = state.cameraTween.toYaw
    state.targetPitch = pose.pitch
    onActivity?.()
  }

  const navigateToTabletFullscreen = (tabletId: string) => {
    const target = tabletInstances.find((t) => t.spec.id === tabletId)
    if (!target) return
    target.fullscreenPressAnim = 1

    if (state.fullscreenTabletId === tabletId) {
      returnToPreviousPose()
      return
    }

    resetZoom()
    const pose = getTabletFullscreenPose(
      THREE,
      DEFAULT_ZOOM_FOV,
      stageEl.clientWidth,
      stageEl.clientHeight,
      target,
    )

    const distToTarget = Math.hypot(
      camera.position.x - pose.x,
      camera.position.y - pose.y,
      camera.position.z - pose.z,
    )
    if (
      distToTarget > 25 ||
      Math.abs(state.yaw - pose.yaw) > 0.02 ||
      Math.abs(state.pitch - pose.pitch) > 0.02
    ) {
      pushCurrentPoseToHistory()
    }

    setFullscreenTabletId(tabletId)
    setActiveView(null)
    if (getHeldMode() === 'none') {
      stageEl.style.cursor = ''
    }
    state.velX = 0
    state.velZ = 0

    if (document.pointerLockElement === stageEl) {
      document.exitPointerLock()
    }

    state.cameraTween = createCameraTween(
      camera.position,
      state.yaw,
      state.pitch,
      pose.x,
      pose.y,
      pose.z,
      pose.yaw,
      pose.pitch,
    )
    state.targetYaw = state.cameraTween.toYaw
    state.targetPitch = pose.pitch
    onActivity?.()
  }

  const returnToPreviousPose = () => {
    window.focus()
    onActivity?.()
    state.velX = 0
    state.velZ = 0
    const prev = state.poseHistory.pop()
    if (prev) {
      setFullscreenTabletId(prev.fullscreenTabletId ?? null)
      setActiveView(prev.activeView)
      state.cameraTween = createCameraTween(
        camera.position,
        state.yaw,
        state.pitch,
        prev.x,
        prev.y,
        prev.z,
        prev.yaw,
        prev.pitch,
      )
      state.targetYaw = state.cameraTween.toYaw
      state.targetPitch = prev.pitch
    } else if (isFocusedWithBlur()) {
      setFullscreenTabletId(null)
      setActiveView('total')
      state.cameraTween = createCameraTween(
        camera.position,
        state.yaw,
        state.pitch,
        SPAWN_POS.x,
        SPAWN_POS.y,
        SPAWN_POS.z,
        SPAWN_YAW,
        SPAWN_PITCH,
      )
      state.targetYaw = state.cameraTween.toYaw
      state.targetPitch = SPAWN_PITCH
    }
  }

  const setNdcFromClient = (clientX: number, clientY: number) => {
    const rect = stageEl.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return false
    pointerNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    raycaster.setFromCamera(pointerNdc, camera)
    return true
  }

  const hitPowerAtClient = (clientX: number, clientY: number) => {
    if (!setNdcFromClient(clientX, clientY)) return null
    const hits = raycaster.intersectObjects(powerTargets, false)
    if (hits.length === 0) return null
    return (hits[0].object.userData.tabletId as string) ?? null
  }

  const hitFullscreenAtClient = (clientX: number, clientY: number) => {
    if (!setNdcFromClient(clientX, clientY)) return null
    const hits = raycaster.intersectObjects(fullscreenTargets, false)
    if (hits.length === 0) return null
    return (hits[0].object.userData.tabletId as string) ?? null
  }

  const isObjectChainVisible = (
    obj: InstanceType<ThreeModule['Object3D']> | null,
  ) => {
    let cur = obj
    while (cur) {
      if (!cur.visible) return false
      cur = cur.parent
    }
    return true
  }

  const hitPlateAtClient = (clientX: number, clientY: number) => {
    if (!setNdcFromClient(clientX, clientY)) return null
    plateRaycaster.setFromCamera(pointerNdc, camera)
    const hits = plateRaycaster.intersectObjects(plateTargets, false)
    for (const hit of hits) {
      if (!isObjectChainVisible(hit.object)) continue
      return (hit.object.userData.tabletId as FocusViewId) ?? null
    }
    return null
  }

  const hitDrawerAtClient = (clientX: number, clientY: number) => {
    if (!setNdcFromClient(clientX, clientY)) return false
    return raycaster.intersectObjects(drawerTargets, false).length > 0
  }

  const hitZebraLatchAtClient = (clientX: number, clientY: number) => {
    if (!setNdcFromClient(clientX, clientY)) return false
    return raycaster.intersectObjects(zebraTargets, false).length > 0
  }

  const hitZebraLabelAtClient = (clientX: number, clientY: number) => {
    const targets = getZebraLabelTargets()
    if (targets.length === 0 || !setNdcFromClient(clientX, clientY)) return null
    const hits = raycaster.intersectObjects(targets, false)
    if (hits.length === 0) return null
    return hits[0].object
  }

  const hitShelfBoxAtClient = (clientX: number, clientY: number) => {
    if (!getShelfBoxTargets) return null
    const targets = getShelfBoxTargets()
    if (targets.length === 0 || !setNdcFromClient(clientX, clientY)) return null
    const hits = raycaster.intersectObjects(targets, false)
    if (hits.length === 0) return null
    return hits[0].object
  }

  const hitScannerAtClient = (clientX: number, clientY: number) => {
    if (getHeldMode() === 'scanner') return false
    if (!setNdcFromClient(clientX, clientY)) return false
    return raycaster.intersectObjects(scannerTargets, false).length > 0
  }

  const hitScannerDockAtClient = (clientX: number, clientY: number) => {
    if (getHeldMode() !== 'scanner') return false
    if (!setNdcFromClient(clientX, clientY)) return false
    return raycaster.intersectObjects(scannerDockTargets, false).length > 0
  }

  const getClickablePlateAtClient = (
    clientX: number,
    clientY: number,
  ): FocusViewId | null => {
    if (
      state.pointerLocked ||
      state.dragTurning ||
      getHeldMode() !== 'none' ||
      hoveredTabletId !== null ||
      pointerOverHud ||
      clientX < 0 ||
      clientY < 0
    ) {
      return null
    }
    if (hitZebraLabelAtClient(clientX, clientY)) return null
    if (hitScannerAtClient(clientX, clientY)) return null
    if (hitPowerAtClient(clientX, clientY)) return null
    if (hitFullscreenAtClient(clientX, clientY)) return null
    if (hitZebraLatchAtClient(clientX, clientY)) return null
    return hitPlateAtClient(clientX, clientY)
  }

  const setIframeDragShield = (shielded: boolean) => {
    state.dragTurning = shielded
    const mode =
      shielded || state.pointerLocked || getHeldMode() !== 'none'
        ? 'none'
        : 'auto'
    if (mode === 'none') {
      hoveredTabletId = null
    }
    for (const t of tabletInstances) {
      if (t.poweredOn && t.wrapperEl.style.visibility !== 'hidden') {
        t.wrapperEl.style.pointerEvents = mode
        t.contentEl.style.pointerEvents = mode
      }
    }
  }

  const refreshCursorAndShield = () => {
    setIframeDragShield(state.dragTurning)
    const held = getHeldMode()
    if (state.pointerLocked) {
      stageEl.style.cursor = ''
    } else if (held === 'scanner') {
      stageEl.style.cursor = 'none'
    } else if (held === 'label') {
      stageEl.style.cursor = canPlaceHeldLabel() ? 'copy' : 'grabbing'
    } else {
      stageEl.style.cursor = ''
    }
  }

  const syncPointerMode = (locked: boolean) => {
    if (
      locked &&
      (abortedHoldPointerLock ||
        activeNavMode === null ||
        (!leftNavHeld && !rightNavHeld))
    ) {
      abortedHoldPointerLock = false
      activeNavMode = null
      if (document.pointerLockElement === stageEl) {
        document.exitPointerLock()
      }
      return
    }
    const wasLocked = state.pointerLocked
    state.pointerLocked = locked
    if (!locked) {
      abortedHoldPointerLock = false
      pointerLockSkipFirstMove = false
      if (wasLocked) {
        leftNavHeld = false
        rightNavHeld = false
        activeNavMode = null
        mouseDownOnStage = false
        mouseDragged = false
        state.mouseMoveX = 0
        state.mouseMoveY = 0
        setIframeDragShield(false)
      }
    }
    if (locked) {
      hoveredTabletId = null
      pointerLockEnteredAt = performance.now()
      pointerLockSkipFirstMove = true
      state.cameraTween = null
      state.targetYaw = state.yaw
      state.targetPitch = state.pitch
      stageEl.style.cursor = ''
      clearActiveFocusForFreeMove()
    } else {
      refreshCursorAndShield()
    }
  }

  const tryEnterPointerLock = () => {
    window.focus()
    if (document.pointerLockElement === stageEl) return
    try {
      const maybePromise = stageEl.requestPointerLock() as unknown as
        | Promise<void>
        | undefined
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Fallback drag-to-look remains available
        })
      }
    } catch {
      // Ignore if blocked
    }
  }

  // Stick visual & deadzone helper (shared by touch and desktop mouse stick drag)
  const setMirrorVisibility = (isMove: boolean, visible: boolean) => {
    const stickEl = isMove
      ? stickRefs.moveStickRef.current
      : stickRefs.aimStickRef.current
    const mirrorEl = isMove
      ? stickRefs.moveMirrorRef.current
      : stickRefs.aimMirrorRef.current
    const mirrorDotEl = isMove
      ? stickRefs.moveMirrorDotRef.current
      : stickRefs.aimMirrorDotRef.current

    if (isMove) {
      state.moveStickEngaged = visible
    } else {
      state.aimStickEngaged = visible
    }

    stickEl?.classList.toggle('is-engaged', visible)
    mirrorEl?.classList.toggle('is-visible', visible)
    if (!visible) {
      mirrorEl?.classList.remove('is-outside-deadzone')
      if (mirrorDotEl) {
        mirrorDotEl.style.transform = 'translate(0px, 0px)'
        mirrorDotEl.classList.remove('is-outside-deadzone')
      }
    }
  }

  const updateStickVector = (
    stickEl: HTMLDivElement | null,
    knobEl: HTMLDivElement | null,
    mirrorEl: HTMLDivElement | null,
    mirrorDotEl: HTMLDivElement | null,
    clientX: number,
    clientY: number,
    isMove: boolean,
  ) => {
    if (!stickEl) return
    const rect = stickEl.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const len = Math.hypot(dx, dy)
    if (len > STICK_MAX_R) {
      dx = (dx / len) * STICK_MAX_R
      dy = (dy / len) * STICK_MAX_R
    }

    const transformStr = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
    if (knobEl) {
      knobEl.style.transform = transformStr
    }
    if (mirrorDotEl) {
      mirrorDotEl.style.transform = transformStr
    }

    const normLen = Math.min(1, len / STICK_MAX_R)
    const outsideDeadzone = normLen > STICK_DEADZONE
    mirrorEl?.classList.toggle('is-outside-deadzone', outsideDeadzone)
    mirrorDotEl?.classList.toggle('is-outside-deadzone', outsideDeadzone)

    let outX = 0
    let outY = 0
    if (outsideDeadzone && len > 0) {
      const rescaled = (normLen - STICK_DEADZONE) / (1 - STICK_DEADZONE)
      const curved = Math.pow(rescaled, STICK_CURVE_EXP)
      const ux = dx / len
      const uy = dy / len
      outX = ux * curved
      outY = uy * curved
    }

    if (isMove) {
      state.touchMoveX = outX * STICK_MOVE_SENSITIVITY
      state.touchMoveY = -outY * STICK_MOVE_SENSITIVITY
    } else {
      state.touchAimX = outX
      state.touchAimY = outY
    }
  }

  const resetStick = (isMove: boolean) => {
    const knobEl = isMove
      ? stickRefs.moveKnobRef.current
      : stickRefs.aimKnobRef.current
    if (knobEl) {
      knobEl.style.transform = 'translate(0px, 0px)'
    }
    setMirrorVisibility(isMove, false)
    if (isMove) {
      state.touchMoveX = 0
      state.touchMoveY = 0
      moveTouchId = null
    } else {
      state.touchAimX = 0
      state.touchAimY = 0
      aimTouchId = null
    }
  }

  const onPointerLockChange = () => {
    syncPointerMode(document.pointerLockElement === stageEl)
    onActivity?.()
  }

  const onPointerLockError = () => {
    syncPointerMode(false)
    onActivity?.()
  }

  const isEditableEventTarget = (e: Event): boolean => {
    const path =
      typeof e.composedPath === 'function' ? e.composedPath() : [e.target]
    for (const node of path) {
      if (!(node instanceof HTMLElement)) continue
      const tag = node.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return true
      }
      if (node.isContentEditable) return true
      const role = node.getAttribute('role')
      if (role === 'textbox' || role === 'combobox') return true
    }
    return false
  }

  const onKeyDown = (e: KeyboardEvent) => {
    onActivity?.()
    if (e.defaultPrevented || isEditableEventTarget(e)) return
    const code = e.code
    const held = getHeldMode()
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      state.pressedKeys.add(code)
    } else if (code === 'KeyR' && held === 'label') {
      e.preventDefault()
      rotateHeldLabel()
    } else if (code === 'KeyQ' && held !== 'none') {
      e.preventDefault()
      cancelHeldItem()
    } else if (code === 'Escape' && !state.pointerLocked) {
      if (held !== 'none') {
        e.preventDefault()
        cancelHeldItem()
      } else if (isFocusedWithBlur()) {
        returnToPreviousPose()
      }
    }
  }

  const onKeyUp = (e: KeyboardEvent) => {
    state.pressedKeys.delete(e.code)
    onActivity?.()
  }

  const onWindowBlur = () => {
    onActivity?.()
    state.pressedKeys.clear()
    state.mouseMoveX = 0
    state.mouseMoveY = 0
    leftNavHeld = false
    rightNavHeld = false
    activeNavMode = null
    externalLooking = false
    mouseDownOnStage = false
    mouseDragged = false
    abortedHoldPointerLock = false
    suppressNextContextMenu = false
    setIframeDragShield(false)
    if (document.pointerLockElement === stageEl) {
      document.exitPointerLock()
    }
    if (mouseStickMode === 'move') resetStick(true)
    if (mouseStickMode === 'aim') resetStick(false)
    if (mouseStickMode === 'zoom') state.zoomEngaged = false
    mouseStickMode = null
    window.setTimeout(() => {
      if (disposed || state.pointerLocked) return
      const activeEl = document.activeElement
      const hit = tabletInstances.find(
        (t) =>
          (t.iframeEl !== null && t.iframeEl === activeEl) ||
          (activeEl !== null && t.contentEl.contains(activeEl)),
      )
      if (!hit) return
      if (
        getHeldMode() !== 'none' ||
        (!(hasPointerActivity && hoveredTabletId === hit.spec.id) &&
          !isFocusedWithBlur())
      ) {
        window.focus()
      }
    }, 0)
  }

  const pushMouseAimVisual = (dxPx: number, dyPx: number) => {
    let vx = state.mouseAimVisualX * 0.45 + dxPx
    let vy = state.mouseAimVisualY * 0.45 + dyPx
    const mag = Math.hypot(vx, vy)
    if (mag > STICK_MAX_R) {
      vx = (vx / mag) * STICK_MAX_R
      vy = (vy / mag) * STICK_MAX_R
    }
    state.mouseAimVisualX = vx
    state.mouseAimVisualY = vy
  }

  const MOVE_SENSITIVITY = 0.003

  const addMouseMoveStick = (dx: number, dy: number) => {
    let nx = state.mouseMoveX + dx * MOVE_SENSITIVITY
    let ny = state.mouseMoveY - dy * MOVE_SENSITIVITY
    const mag = Math.hypot(nx, ny)
    if (mag > 1) {
      nx /= mag
      ny /= mag
    }
    state.mouseMoveX = nx
    state.mouseMoveY = ny
  }

  const applyMouseLookDelta = (dx: number, dy: number, sensitivity: number) => {
    if (state.cameraTween) {
      state.targetYaw = state.yaw
      state.targetPitch = state.pitch
      state.cameraTween = null
    }
    const prevYaw = state.targetYaw
    const prevPitch = state.targetPitch
    state.targetYaw -= dx * sensitivity
    state.targetPitch -= dy * sensitivity
    const maxPitch = Math.PI * 0.46
    state.targetPitch = Math.max(
      -maxPitch,
      Math.min(maxPitch, state.targetPitch),
    )
    const dYaw = state.targetYaw - prevYaw
    const dPitch = state.targetPitch - prevPitch
    if (dYaw !== 0 || dPitch !== 0) {
      pushMouseAimVisual(-dYaw * 640, -dPitch * 640)
    }
  }

  const beginExternalLook = () => {
    if (getHeldMode() !== 'none') return
    externalLooking = true
    setIframeDragShield(true)
    onActivity?.()
  }

  const applyExternalLookDelta = (dx: number, dy: number) => {
    onActivity?.()
    if (state.pointerLocked) return
    if (!externalLooking) {
      beginExternalLook()
    }
    if (!externalLooking || Math.hypot(dx, dy) > 150) return
    clearActiveFocusForFreeMove()
    if (activeNavMode === 'move') {
      addMouseMoveStick(dx, dy)
      return
    }
    const fovScale = camera.fov / DEFAULT_ZOOM_FOV
    const sensitivity = 0.0022 * fovScale * 1.25
    applyMouseLookDelta(dx, dy, sensitivity)
  }

  const endExternalLook = () => {
    if (!externalLooking) return
    externalLooking = false
    if (!leftNavHeld && !rightNavHeld) {
      setIframeDragShield(false)
    }
    onActivity?.()
  }

  const onMouseMove = (e: MouseEvent) => {
    if (Date.now() - lastTouchTime < 700) return
    onActivity?.()
    state.lastMouseX = e.clientX
    state.lastMouseY = e.clientY
    const moveTarget = e.target as HTMLElement | null
    pointerOverHud = Boolean(
      moveTarget &&
        moveTarget.closest(
          '.scene3d-hud-top, .scene3d-hud-bottom, .scene3d-reel-modal, .scene3d-scanner-btn, .scene3d-office-login, .scene3d-office-login-hint, .scene3d-challenge, .tablet-screen-embed',
        ),
    )

    if (mouseStickMode === 'move') {
      updateStickVector(
        stickRefs.moveStickRef.current,
        stickRefs.moveKnobRef.current,
        stickRefs.moveMirrorRef.current,
        stickRefs.moveMirrorDotRef.current,
        e.clientX,
        e.clientY,
        true,
      )
      return
    }

    if (mouseStickMode === 'aim') {
      updateStickVector(
        stickRefs.aimStickRef.current,
        stickRefs.aimKnobRef.current,
        stickRefs.aimMirrorRef.current,
        stickRefs.aimMirrorDotRef.current,
        e.clientX,
        e.clientY,
        false,
      )
      return
    }

    if (mouseStickMode === 'zoom') {
      setZoomFromClientY(e.clientY)
      return
    }

    const fovScale = camera.fov / DEFAULT_ZOOM_FOV
    const sensitivity = 0.0022 * fovScale
    const isNavigating = activeNavMode !== null && (leftNavHeld || rightNavHeld)
    if (state.pointerLocked && isNavigating) {
      // Ignore synthetic browser cursor-warp deltas emitted right as pointer lock engages
      const moveMag = Math.hypot(e.movementX, e.movementY)
      if (pointerLockSkipFirstMove) {
        pointerLockSkipFirstMove = false
        return
      }
      if (
        (performance.now() - pointerLockEnteredAt < 180 && moveMag > 40) ||
        moveMag > 250
      ) {
        return
      }
      if (activeNavMode === 'move') {
        addMouseMoveStick(e.movementX, e.movementY)
      } else {
        applyMouseLookDelta(e.movementX, e.movementY, sensitivity)
      }
    } else if (isNavigating) {
      const distFromDown = Math.hypot(
        e.clientX - mouseDownStartX,
        e.clientY - mouseDownStartY,
      )
      if (!mouseDragged && distFromDown >= 5) {
        mouseDragged = true
        clearActiveFocusForFreeMove()
        setIframeDragShield(true)
        abortedHoldPointerLock = false
        tryEnterPointerLock()
      }
      if (mouseDragged) {
        const dx = e.clientX - lastDragX
        const dy = e.clientY - lastDragY
        if (Math.hypot(dx, dy) <= 150) {
          if (activeNavMode === 'move') {
            addMouseMoveStick(dx, dy)
          } else {
            applyMouseLookDelta(dx, dy, sensitivity * 1.25)
          }
        }
      }
      lastDragX = e.clientX
      lastDragY = e.clientY
    } else {
      const held = getHeldMode()
      if (held === 'label') {
        stageEl.style.cursor = canPlaceHeldLabel() ? 'copy' : 'grabbing'
        return
      }
      if (held === 'scanner') {
        const hitDock = hitScannerDockAtClient(e.clientX, e.clientY)
        stageEl.style.cursor = hitDock ? 'pointer' : 'none'
        return
      }
      const hitLabel = Boolean(hitZebraLabelAtClient(e.clientX, e.clientY))
      const hitScanner = !hitLabel && hitScannerAtClient(e.clientX, e.clientY)
      const hitPower =
        !hitLabel && !hitScanner ? hitPowerAtClient(e.clientX, e.clientY) : null
      const hitFullscreen =
        !hitLabel && !hitScanner && !hitPower
          ? hitFullscreenAtClient(e.clientX, e.clientY)
          : null
      const hitZebra =
        !hitLabel &&
        !hitScanner &&
        !hitPower &&
        !hitFullscreen &&
        hitZebraLatchAtClient(e.clientX, e.clientY)
      const hitPlate =
        !hitLabel && !hitScanner && !hitPower && !hitFullscreen && !hitZebra
          ? hitPlateAtClient(e.clientX, e.clientY)
          : null
      const hitDrawer =
        !hitLabel &&
        !hitScanner &&
        !hitPower &&
        !hitFullscreen &&
        !hitZebra &&
        !hitPlate &&
        hitDrawerAtClient(e.clientX, e.clientY)
      const hitShelfBox =
        !hitLabel &&
        !hitScanner &&
        !hitPower &&
        !hitFullscreen &&
        !hitZebra &&
        !hitPlate &&
        !hitDrawer &&
        Boolean(hitShelfBoxAtClient(e.clientX, e.clientY))
      stageEl.style.cursor =
        hitLabel ||
        hitScanner ||
        hitPower ||
        hitFullscreen ||
        hitZebra ||
        hitDrawer ||
        hitPlate ||
        hitShelfBox ||
        isFocusedWithBlur()
          ? 'pointer'
          : ''
    }
  }

  const onStageContextMenu = (e: MouseEvent) => {
    if (leftNavHeld || rightNavHeld || suppressNextContextMenu) {
      suppressNextContextMenu = false
      e.preventDefault()
      return
    }
    const target = e.target as HTMLElement | null
    if (
      target &&
      target.closest(
        '.scene3d-hud-top, .scene3d-hud-bottom, .scene3d-reel-modal, .scene3d-scanner-btn, .scene3d-office-login, .scene3d-office-login-hint, .scene3d-challenge',
      )
    ) {
      return
    }
    e.preventDefault()
    if (getHeldMode() !== 'none') {
      cancelHeldItem()
    }
  }

  const onStageAuxClick = (e: MouseEvent) => {
    if (e.button === 1) {
      e.preventDefault()
    }
  }

  const onStageMouseDown = (e: MouseEvent) => {
    onActivity?.()
    suppressNextContextMenu = false
    if (Date.now() - lastTouchTime < 700 || mouseStickMode !== null) return

    if (leftNavHeld && e.button === 2) {
      e.preventDefault()
      if (getHeldMode() !== 'none') {
        return
      }
      rightNavHeld = true
      activeNavMode = 'look'
      mouseDragged = true
      lastDragX = e.clientX
      lastDragY = e.clientY
      if (!state.pointerLocked) {
        clearActiveFocusForFreeMove()
        setIframeDragShield(true)
        abortedHoldPointerLock = false
        tryEnterPointerLock()
      }
      return
    }

    if ((rightNavHeld || externalLooking) && e.button === 0) {
      e.preventDefault()
      leftNavHeld = true
      activeNavMode = 'move'
      mouseDragged = true
      state.mouseMoveX = 0
      state.mouseMoveY = 0
      lastDragX = e.clientX
      lastDragY = e.clientY
      if (!state.pointerLocked) {
        clearActiveFocusForFreeMove()
        setIframeDragShield(true)
        abortedHoldPointerLock = false
        tryEnterPointerLock()
      }
      return
    }

    const target = e.target as HTMLElement | null
    if (
      target &&
      target.closest(
        '.scene3d-hud-top, .scene3d-hud-bottom, .scene3d-reel-modal, .scene3d-scanner-btn, .scene3d-office-login, .scene3d-office-login-hint, .scene3d-challenge',
      )
    ) {
      return
    }

    if (e.button === 1) {
      e.preventDefault()
      toggleScanner()
      return
    }

    if (e.button === 2) {
      e.preventDefault()
      if (getHeldMode() !== 'none') {
        return
      }
      if (!state.pointerLocked) {
        mouseDownOnStage = true
        mouseDragged = false
        mouseDownStartX = e.clientX
        mouseDownStartY = e.clientY
        rightNavHeld = true
        activeNavMode = 'look'
        lastDragX = e.clientX
        lastDragY = e.clientY
        setIframeDragShield(true)
      }
      return
    }

    if (e.button === 0 && target) {
      if (stickRefs.zoomCtrlRef.current?.contains(target)) {
        e.preventDefault()
        mouseStickMode = 'zoom'
        state.zoomEngaged = true
        setZoomFromClientY(e.clientY)
        return
      }
      if (stickRefs.moveStickRef.current?.contains(target)) {
        e.preventDefault()
        mouseStickMode = 'move'
        setMirrorVisibility(true, true)
        updateStickVector(
          stickRefs.moveStickRef.current,
          stickRefs.moveKnobRef.current,
          stickRefs.moveMirrorRef.current,
          stickRefs.moveMirrorDotRef.current,
          e.clientX,
          e.clientY,
          true,
        )
        return
      }
      if (stickRefs.aimStickRef.current?.contains(target)) {
        e.preventDefault()
        mouseStickMode = 'aim'
        setMirrorVisibility(false, true)
        updateStickVector(
          stickRefs.aimStickRef.current,
          stickRefs.aimKnobRef.current,
          stickRefs.aimMirrorRef.current,
          stickRefs.aimMirrorDotRef.current,
          e.clientX,
          e.clientY,
          false,
        )
        return
      }
    }

    if (state.pointerLocked) {
      return
    }

    if (e.button === 0) {
      // Let embedded no-iframe screens (e.g. Dashfront Shadow DOM) handle left-click/drag/select natively
      // while right-click drag and middle-click still drive 3D look-around and the barcode scanner.
      if (
        getHeldMode() === 'none' &&
        target &&
        target.closest('.tablet-screen-embed')
      ) {
        return
      }
      mouseDownOnStage = true
      mouseDragged = false
      mouseDownStartX = e.clientX
      mouseDownStartY = e.clientY
      leftNavHeld = true
      activeNavMode = 'move'
      state.mouseMoveX = 0
      state.mouseMoveY = 0
      lastDragX = e.clientX
      lastDragY = e.clientY

      const hitInteractive =
        getHeldMode() !== 'none' ||
        Boolean(hitZebraLabelAtClient(e.clientX, e.clientY)) ||
        hitScannerAtClient(e.clientX, e.clientY) ||
        Boolean(hitPowerAtClient(e.clientX, e.clientY)) ||
        Boolean(hitFullscreenAtClient(e.clientX, e.clientY)) ||
        hitZebraLatchAtClient(e.clientX, e.clientY) ||
        Boolean(hitPlateAtClient(e.clientX, e.clientY)) ||
        hitDrawerAtClient(e.clientX, e.clientY)
      if (!hitInteractive) {
        setIframeDragShield(true)
      }
    }
  }

  const onWindowMouseUp = (e: MouseEvent) => {
    onActivity?.()
    if (mouseStickMode === 'move') {
      resetStick(true)
      mouseStickMode = null
      return
    }
    if (mouseStickMode === 'aim') {
      resetStick(false)
      mouseStickMode = null
      return
    }
    if (mouseStickMode === 'zoom') {
      state.zoomEngaged = false
      mouseStickMode = null
      return
    }

    if (e.button === 2) {
      const wasRightNav = rightNavHeld
      const hadDrag = mouseDragged || state.pointerLocked
      rightNavHeld = false
      externalLooking = false
      if (wasRightNav && hadDrag) {
        suppressNextContextMenu = true
        window.setTimeout(() => {
          suppressNextContextMenu = false
        }, 100)
      }
      if (leftNavHeld) {
        activeNavMode = 'move'
        lastDragX = e.clientX
        lastDragY = e.clientY
        return
      }
      activeNavMode = null
      mouseDownOnStage = false
      mouseDragged = false
      setIframeDragShield(false)
      if (document.pointerLockElement === stageEl) {
        document.exitPointerLock()
      } else if (wasRightNav && hadDrag) {
        abortedHoldPointerLock = true
      }
      return
    }

    if (e.button === 0) {
      const wasLeftNav = leftNavHeld
      const wasClickOnStage =
        mouseDownOnStage && !mouseDragged && !rightNavHeld && !externalLooking
      const wasLocked = state.pointerLocked
      const hadPointerLockAttempt =
        wasLeftNav && (mouseDragged || state.pointerLocked)
      leftNavHeld = false
      state.mouseMoveX = 0
      state.mouseMoveY = 0

      if (rightNavHeld) {
        activeNavMode = 'look'
        lastDragX = e.clientX
        lastDragY = e.clientY
        return
      }
      if (externalLooking) {
        activeNavMode = null
        mouseDownOnStage = false
        mouseDragged = false
        if (document.pointerLockElement === stageEl) {
          document.exitPointerLock()
        } else if (hadPointerLockAttempt) {
          abortedHoldPointerLock = true
        }
        return
      }

      activeNavMode = null
      mouseDownOnStage = false
      mouseDragged = false
      setIframeDragShield(false)

      if (document.pointerLockElement === stageEl) {
        document.exitPointerLock()
        return
      }
      if (hadPointerLockAttempt) {
        abortedHoldPointerLock = true
        return
      }

      if (
        wasClickOnStage &&
        !wasLocked &&
        Date.now() - lastTouchTime >= 700
      ) {
        const held = getHeldMode()
        if (held === 'label') {
          placeHeldLabel()
          return
        }

        if (held === 'scanner') {
          if (hitScannerDockAtClient(e.clientX, e.clientY)) {
            putDownScanner()
            return
          }
          triggerScannerPulse()
          return
        }

        const labelObj = hitZebraLabelAtClient(e.clientX, e.clientY)
        if (labelObj) {
          pickUpZebraLabel(labelObj)
          return
        }
        if (hitScannerAtClient(e.clientX, e.clientY)) {
          pickUpScanner()
          return
        }
        const powerId = hitPowerAtClient(e.clientX, e.clientY)
        if (powerId) {
          reloadTablet(powerId)
          return
        }
        const fullscreenId = hitFullscreenAtClient(e.clientX, e.clientY)
        if (fullscreenId) {
          navigateToTabletFullscreen(fullscreenId)
          return
        }
        if (hitZebraLatchAtClient(e.clientX, e.clientY)) {
          openZebraReelPicker()
          return
        }
        const plateId = hitPlateAtClient(e.clientX, e.clientY)
        if (plateId) {
          if (state.activeView === plateId) {
            navigateToFocusView('total')
          } else {
            navigateToFocusView(plateId)
          }
          return
        }
        if (hitDrawerAtClient(e.clientX, e.clientY)) {
          toggleCashDrawer()
          return
        }
        const shelfBoxHit = hitShelfBoxAtClient(e.clientX, e.clientY)
        if (shelfBoxHit && toggleShelfBox?.(shelfBoxHit)) {
          return
        }
        // Clicking the blurred backdrop around the focused item returns to previous position
        if (isFocusedWithBlur()) {
          returnToPreviousPose()
        }
      }
    }
  }

  const onStageTouchStart = (e: TouchEvent) => {
    onActivity?.()
    lastTouchTime = Date.now()
    const target = e.target as HTMLElement | null
    if (
      target &&
      target.closest(
        '.scene3d-hud-top, .scene3d-hud-bottom, .scene3d-reel-modal, .scene3d-scanner-btn, .scene3d-office-login, .scene3d-office-login-hint, .scene3d-challenge, .tablet-screen-embed',
      )
    ) {
      return
    }

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      const touchTarget = touch.target as HTMLElement | null
      if (touchTarget && stickRefs.zoomCtrlRef.current?.contains(touchTarget)) {
        if (zoomTouchId === null) {
          zoomTouchId = touch.identifier
          state.zoomEngaged = true
          setZoomFromClientY(touch.clientY)
        }
        e.preventDefault()
      } else if (
        touchTarget &&
        stickRefs.moveStickRef.current?.contains(touchTarget)
      ) {
        if (moveTouchId === null) {
          moveTouchId = touch.identifier
          setMirrorVisibility(true, true)
          updateStickVector(
            stickRefs.moveStickRef.current,
            stickRefs.moveKnobRef.current,
            stickRefs.moveMirrorRef.current,
            stickRefs.moveMirrorDotRef.current,
            touch.clientX,
            touch.clientY,
            true,
          )
        }
        e.preventDefault()
      } else if (
        touchTarget &&
        stickRefs.aimStickRef.current?.contains(touchTarget)
      ) {
        if (aimTouchId === null) {
          aimTouchId = touch.identifier
          setMirrorVisibility(false, true)
          updateStickVector(
            stickRefs.aimStickRef.current,
            stickRefs.aimKnobRef.current,
            stickRefs.aimMirrorRef.current,
            stickRefs.aimMirrorDotRef.current,
            touch.clientX,
            touch.clientY,
            false,
          )
        }
        e.preventDefault()
      } else if (tapTouchId === null) {
        tapTouchId = touch.identifier
        tapStartX = touch.clientX
        tapStartY = touch.clientY
      }
    }
  }

  const onWindowTouchMove = (e: TouchEvent) => {
    onActivity?.()
    lastTouchTime = Date.now()
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      if (touch.identifier === zoomTouchId) {
        setZoomFromClientY(touch.clientY)
        e.preventDefault()
      } else if (touch.identifier === moveTouchId) {
        updateStickVector(
          stickRefs.moveStickRef.current,
          stickRefs.moveKnobRef.current,
          stickRefs.moveMirrorRef.current,
          stickRefs.moveMirrorDotRef.current,
          touch.clientX,
          touch.clientY,
          true,
        )
        e.preventDefault()
      } else if (touch.identifier === aimTouchId) {
        updateStickVector(
          stickRefs.aimStickRef.current,
          stickRefs.aimKnobRef.current,
          stickRefs.aimMirrorRef.current,
          stickRefs.aimMirrorDotRef.current,
          touch.clientX,
          touch.clientY,
          false,
        )
        e.preventDefault()
      }
    }
  }

  const onWindowTouchEnd = (e: TouchEvent) => {
    onActivity?.()
    lastTouchTime = Date.now()
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      if (touch.identifier === zoomTouchId) {
        zoomTouchId = null
        state.zoomEngaged = false
      } else if (touch.identifier === moveTouchId) {
        resetStick(true)
      } else if (touch.identifier === aimTouchId) {
        resetStick(false)
      } else if (touch.identifier === tapTouchId) {
        tapTouchId = null
        const dist = Math.hypot(
          touch.clientX - tapStartX,
          touch.clientY - tapStartY,
        )
        if (dist < 14) {
          const held = getHeldMode()
          if (held === 'label') {
            placeHeldLabel(touch.clientX, touch.clientY)
          } else if (held === 'scanner') {
            if (hitScannerDockAtClient(touch.clientX, touch.clientY)) {
              putDownScanner()
            } else {
              triggerScannerPulse()
            }
          } else {
            const labelObj = hitZebraLabelAtClient(touch.clientX, touch.clientY)
            if (labelObj) {
              pickUpZebraLabel(labelObj)
            } else if (hitScannerAtClient(touch.clientX, touch.clientY)) {
              pickUpScanner()
            } else {
              const powerId = hitPowerAtClient(touch.clientX, touch.clientY)
              if (powerId) {
                reloadTablet(powerId)
              } else {
                const fullscreenId = hitFullscreenAtClient(
                  touch.clientX,
                  touch.clientY,
                )
                if (fullscreenId) {
                  navigateToTabletFullscreen(fullscreenId)
                } else if (hitZebraLatchAtClient(touch.clientX, touch.clientY)) {
                  openZebraReelPicker()
                } else {
                  const plateId = hitPlateAtClient(touch.clientX, touch.clientY)
                  if (plateId) {
                    if (state.activeView === plateId) {
                      navigateToFocusView('total')
                    } else {
                      navigateToFocusView(plateId)
                    }
                  } else if (hitDrawerAtClient(touch.clientX, touch.clientY)) {
                    toggleCashDrawer()
                  } else {
                    const shelfBoxHit = hitShelfBoxAtClient(
                      touch.clientX,
                      touch.clientY,
                    )
                    if (shelfBoxHit && toggleShelfBox?.(shelfBoxHit)) {
                      // Toggled parcel between shelf and tabletop stack
                    } else if (isFocusedWithBlur()) {
                      returnToPreviousPose()
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  const onStageWheel = (e: WheelEvent) => {
    const target = e.target as HTMLElement | null
    if (
      target &&
      target.closest(
        '.scene3d-hud-top, .scene3d-hud-bottom, .scene3d-reel-modal, .scene3d-challenge, .tablet-screen-embed',
      )
    ) {
      return
    }
    e.preventDefault()
    const step = -Math.sign(e.deltaY) * Math.min(0.14, Math.max(0.05, Math.abs(e.deltaY) * 0.0012))
    adjustZoom(step)
    onActivity?.()
  }

  const onZoomDoubleClick = (e: MouseEvent) => {
    e.stopPropagation()
    resetZoom()
    onActivity?.()
  }

  document.addEventListener('pointerlockchange', onPointerLockChange)
  document.addEventListener('pointerlockerror', onPointerLockError)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onWindowBlur)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onWindowMouseUp)
  window.addEventListener('touchmove', onWindowTouchMove, { passive: false })
  window.addEventListener('touchend', onWindowTouchEnd)
  window.addEventListener('touchcancel', onWindowTouchEnd)
  stageEl.addEventListener('mousedown', onStageMouseDown)
  stageEl.addEventListener('auxclick', onStageAuxClick)
  stageEl.addEventListener('contextmenu', onStageContextMenu)
  stageEl.addEventListener('wheel', onStageWheel, { passive: false })
  stageEl.addEventListener('touchstart', onStageTouchStart, { passive: false })
  stickRefs.zoomCtrlRef.current?.addEventListener('dblclick', onZoomDoubleClick)

  const cleanup = () => {
    disposed = true
    document.removeEventListener('pointerlockchange', onPointerLockChange)
    document.removeEventListener('pointerlockerror', onPointerLockError)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onWindowBlur)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onWindowMouseUp)
    window.removeEventListener('touchmove', onWindowTouchMove)
    window.removeEventListener('touchend', onWindowTouchEnd)
    window.removeEventListener('touchcancel', onWindowTouchEnd)
    stageEl.removeEventListener('mousedown', onStageMouseDown)
    stageEl.removeEventListener('auxclick', onStageAuxClick)
    stageEl.removeEventListener('contextmenu', onStageContextMenu)
    stageEl.removeEventListener('wheel', onStageWheel)
    stageEl.removeEventListener('touchstart', onStageTouchStart)
    stickRefs.zoomCtrlRef.current?.removeEventListener(
      'dblclick',
      onZoomDoubleClick,
    )

    for (const fn of cleanupFns) fn()
  }

  return {
    navigateToFocusView,
    returnToPreviousPose,
    clearActiveFocusForFreeMove,
    refreshCursorAndShield,
    beginExternalLook,
    applyExternalLookDelta,
    endExternalLook,
    getHoveredPlateId: () =>
      getClickablePlateAtClient(state.lastMouseX, state.lastMouseY),
    cleanup,
  }
}
