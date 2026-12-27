import type { RefObject } from 'preact'
import type { VirtualScreensSnapshot } from './challengeLayout'
import type { SceneBroadcastChannel } from './iframeChannel'
import type {
  NormalizedUvRect,
  RecordedFrameTuple,
  RecordedInitialSnapshot,
  RecordedSceneEvent,
  RecordedTabletGeometry,
  ReplayCameraFollowMode,
  UnpackedRecordingSession,
} from './recorder/recordingTypes'

export type ThreeModule = typeof import('three')
export type CSS3DObjectConstructor =
  typeof import('three/examples/jsm/renderers/CSS3DRenderer.js').CSS3DObject

export interface Disposable {
  dispose: () => void
}

export type TargetKind =
  | 'label'
  | 'screen'
  | 'drawer'
  | 'power'
  | 'fullscreen'
  | 'zebra-latch'
  | 'zebra-label'
  | 'scanner'
  | 'scanner-dock'

export type HeldItemMode = 'none' | 'label' | 'scanner'

export type ShowroomChallengeStepId =
  | 'login'
  | 'pickFromShelf'
  | 'scan'
  | 'printReceipt'

export interface ShowroomChallengeProgress {
  login: boolean
  pickFromShelf: boolean
  scan: boolean
  printReceipt: boolean
}

export interface OfficeGoogleLoginState {
  waiting: boolean
  tabletId: string
  googleClientId?: string
  origin?: string
}

export type ScannerTargetId = 'pos-center' | 'dash-left'

export interface BarcodeScanEvent {
  code: string
  format: string
  tabletId: ScannerTargetId
  deliveredToTablet: boolean
  timestamp: number
}

export interface EuroCashBreakdown {
  cents: number
  amount: number
  notes: Record<'100' | '50' | '20' | '10' | '5', number>
  coins: Record<'200' | '100' | '50' | '20' | '10' | '5' | '2' | '1', number>
}

export type ZebraReelId = '25x13' | '57x32' | '101x51' | '101x152'

export interface ZebraMediaInfo {
  [key: string]: unknown
  id: ZebraReelId
  label: string
  dpi: number
  widthMm: number
  heightMm: number
  widthPx: number
  heightPx: number
}

export type NavPresetId = 'total' | 'left' | 'center' | 'right' | 'drawer'

export type FocusViewId = NavPresetId

export type ShelfWallId = 'back' | 'left' | 'right'

export interface ShelfSlot {
  id: string
  wall: ShelfWallId
  bayIndex: number
  levelIndex: number
  centerX: number
  surfaceY: number
  centerZ: number
  usableWidth: number
  usableDepth: number
  clearanceHeight: number
  facingYaw: number
}

export interface ShelfProductInput {
  id: string | number
  sku?: string
  name?: string
  title?: string
  price?: number | string
  priceCents?: number
  currency?: string
  image?: string
  imageUrl?: string
  picture?: string
  stock: number
  slotId?: string
  wall?: ShelfWallId
  imageAspectRatio?: number
  boxColor?: string
  maxVisible?: number
}

export interface ShelfProductSummary {
  id: string
  sku?: string
  name?: string
  stock: number
  renderedBoxes: number
  slotIds: string[]
  aspectRatio: number
}

export interface TargetedDevice {
  title: string
  kind: TargetKind
  poweredOn?: boolean
  controllablePower?: boolean
  loginRequiredPrompt?: boolean
}

export interface ScreenPowerSummary {
  id: string
  title: string
  subtitle: string
  poweredOn: boolean
  enabled: boolean
}

export type SoloPaymentStatus =
  | 'idle'
  | 'pending'
  | 'processing'
  | 'completed'
  | 'cancelled'
  | 'failed'

export interface SoloPaymentInfo {
  [key: string]: unknown
  paymentId: string
  amount: number
  cents: number
  currency: string
  reference?: string
  description?: string
  status: SoloPaymentStatus
  requestedBy: string
  startedAt: number
  completedAt?: number
  reason?: string
  transactionCode?: string
}

export interface SoloEmulatorStatus {
  [key: string]: unknown
  available: boolean
  tabletId: string
  poweredOn: boolean
  enabled: boolean
  status: SoloPaymentStatus
  activePayment: SoloPaymentInfo | null
}

export interface DashfrontEmbedConfig {
  scriptUrl: string
  apiPath: string
  assetBase?: string
  routerMode?: 'browser' | 'memory' | 'hash'
  initialPath?: string
  shadowDom?: boolean
  containerId?: string
}

export interface TabletSpec {
  id: string
  title: string
  subtitle: string
  url: string
  kind?: 'iframe' | 'solo-emulator' | 'dashfront-embed'
  embed?: DashfrontEmbedConfig
  x: number
  cssW: number
  cssH: number
  physicalScale: number
  bezelPad: number
  bottomClearance: number
  tiltAngle?: number
  initialPower?: boolean
  canControlScreens?: boolean
  crop?: {
    x: number
    y: number
    w: number
    h: number
  }
}

export interface TabletInstance {
  spec: TabletSpec
  poweredOn: boolean
  enabledByMain: boolean
  loginPromptTimer: number
  cutoutMesh: InstanceType<ThreeModule['Mesh']>
  loginOsdMesh: InstanceType<ThreeModule['Mesh']>
  loginOsdMat: InstanceType<ThreeModule['MeshBasicMaterial']>
  camDot: InstanceType<ThreeModule['Mesh']>
  powerBtnGroup: InstanceType<ThreeModule['Group']>
  powerFaceMat: InstanceType<ThreeModule['MeshStandardMaterial']>
  powerUserData: {
    tabletTitle: string
    tabletId: string
    kind: 'power'
    poweredOn: boolean
    controllablePower: boolean
  }
  powerBaseZ: number
  powerHover: number
  powerPressAnim: number
  reloadFlash: number
  fullscreenBtnGroup: InstanceType<ThreeModule['Group']>
  fullscreenFaceMat: InstanceType<ThreeModule['MeshStandardMaterial']>
  fullscreenBaseZ: number
  fullscreenHover: number
  fullscreenPressAnim: number
  cssObject: InstanceType<CSS3DObjectConstructor>
  wrapperEl: HTMLDivElement
  iframeEl: HTMLIFrameElement | null
  contentEl: HTMLElement
  tabletW: number
  tabletH: number
  centerY: number
  outlineObjects: Array<InstanceType<ThreeModule['Object3D']>>
}

export interface LoupeInstance {
  viewId: NavPresetId
  loupeGroup: InstanceType<ThreeModule['Group']>
  loupeVisual: InstanceType<ThreeModule['Group']>
  exitVisual: InstanceType<ThreeModule['Group']>
  loupeHitGroup: InstanceType<ThreeModule['Group']>
  exitHitGroup: InstanceType<ThreeModule['Group']>
  plateMesh: InstanceType<ThreeModule['Mesh']> | null
  baseScale: number
  baseY: number
  baseZ: number
  liftAxis: 'y' | 'z'
  hover: number
}

export interface CameraTween {
  fromX: number
  fromY: number
  fromZ: number
  fromYaw: number
  fromPitch: number
  toX: number
  toY: number
  toZ: number
  toYaw: number
  toPitch: number
  elapsed: number
  duration: number
}

export interface SavedPose {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  activeView: FocusViewId | null
  fullscreenTabletId?: string | null
}

export interface SceneRuntimeState {
  yaw: number
  pitch: number
  targetYaw: number
  targetPitch: number
  velX: number
  velZ: number
  pointerLocked: boolean
  dragTurning: boolean
  activeView: FocusViewId | null
  fullscreenTabletId: string | null
  poseHistory: SavedPose[]
  cameraTween: CameraTween | null
  lastMouseX: number
  lastMouseY: number
  pressedKeys: Set<string>
  mouseMoveX: number
  mouseMoveY: number
  touchMoveX: number
  touchMoveY: number
  touchAimX: number
  touchAimY: number
  moveStickEngaged: boolean
  aimStickEngaged: boolean
  zoomEngaged: boolean
  zoomNorm: number
  targetZoomNorm: number
  mouseAimVisualX: number
  mouseAimVisualY: number
}

export interface TouchStickRefs {
  moveStickRef: RefObject<HTMLDivElement | null>
  moveKnobRef: RefObject<HTMLDivElement | null>
  moveMirrorRef: RefObject<HTMLDivElement | null>
  moveMirrorDotRef: RefObject<HTMLDivElement | null>
  aimStickRef: RefObject<HTMLDivElement | null>
  aimKnobRef: RefObject<HTMLDivElement | null>
  aimMirrorRef: RefObject<HTMLDivElement | null>
  aimMirrorDotRef: RefObject<HTMLDivElement | null>
  zoomCtrlRef: RefObject<HTMLDivElement | null>
  zoomKnobRef: RefObject<HTMLDivElement | null>
}

export interface SceneCallbacks {
  onActiveViewChange: (view: FocusViewId | null) => void
  onFullscreenTabletChange?: (tabletId: string | null) => void
  onDrawerChange: (isOpen: boolean) => void
  onZebraReelChange?: (media: ZebraMediaInfo) => void
  onZebraReelPickerOpen?: () => void
  onHeldModeChange?: (mode: HeldItemMode) => void
  onBarcodeScan?: (scan: BarcodeScanEvent) => void
  onScannerTargetChange?: (target: ScannerTargetId) => void
  onOfficeGoogleLoginChange?: (state: OfficeGoogleLoginState | null) => void
  onChallengeAdvance?: (step: ShowroomChallengeStepId) => void
  onVirtualScreensChange?: (snapshot: VirtualScreensSnapshot) => void
}

export interface SceneRecordingStartOptions {
  startedAtPerfNow: number
  getHudExclusionRects: () => NormalizedUvRect[]
  paintSyncStamp?: (frameIndex: number) => void
  onStats?: (stats: {
    durationMs: number
    frameCount: number
    eventCount: number
  }) => void
}

export interface SceneRecordingStopResult {
  initialSnapshot: RecordedInitialSnapshot
  tablets: RecordedTabletGeometry[]
  frames: RecordedFrameTuple[]
  events: RecordedSceneEvent[]
  shelfImageBlobs: Record<string, Blob>
}

export interface SceneReplayCallbacks {
  onProgress?: (currentTimeMs: number, durationMs: number, playing: boolean) => void
  onCameraFollowChange?: (mode: ReplayCameraFollowMode) => void
  onReelPickerModalChange?: (open: boolean) => void
  onAudioMuteChange?: (muted: boolean) => void
}

export interface SceneReplayHandle {
  play: () => Promise<void>
  pause: () => void
  seek: (timeMs: number) => void
  setPlaybackRate: (rate: number) => void
  setMuted: (muted: boolean) => void
  setCameraFollowMode: (mode: ReplayCameraFollowMode) => void
  exit: () => void
}

export interface SceneController {
  channel: SceneBroadcastChannel
  navigateToView: (view: NavPresetId) => void
  returnToPrevious: () => void
  toggleDrawer: () => void
  setDrawerCash: (amountEur: number) => void
  setTabletPower: (tabletId: string, poweredOn: boolean) => void
  toggleTabletPower: (tabletId: string) => void
  setZebraReel: (reelId: ZebraReelId) => void
  getZebraMedia: () => ZebraMediaInfo
  printZpl: (zpl: string) => void
  printEscPos: (payload: string | Uint8Array | number[]) => void
  rotateHeldLabel: () => void
  dropHeldItem: () => void
  toggleScanner: () => void
  setScannerTarget: (target: ScannerTargetId) => void
  getScannerTarget: () => ScannerTargetId
  onBarcodeScan: (callback: (scan: BarcodeScanEvent) => void) => () => void
  startOfficeGoogleLogin: (payload?: {
    credential?: string
    idToken?: string
  }) => void
  syncOfficeLoginOverlay: () => void
  setShelfProducts: (products: ShelfProductInput[]) => ShelfProductSummary[]
  upsertShelfProduct: (
    product: Partial<ShelfProductInput> & { id: string | number },
  ) => ShelfProductSummary[]
  clearShelves: () => void
  startRecordingSession?: (options: SceneRecordingStartOptions) => boolean
  recordCustomEvent?: (
    event:
      | { type: 'zebra:pickerModal'; open: boolean }
      | { type: 'audio:mute'; muted: boolean }
      | { type: 'hud:rects'; rects: NormalizedUvRect[] },
  ) => void
  stopRecordingSession?: () => Promise<SceneRecordingStopResult | null>
  enterReplayMode?: (
    session: UnpackedRecordingSession,
    callbacks?: SceneReplayCallbacks,
  ) => SceneReplayHandle | null
  dispose: () => void
}
