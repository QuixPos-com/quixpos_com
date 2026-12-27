import { useEffect, useRef, useState } from 'preact/hooks'
import {
  type BackgroundAudioController,
  mountBackgroundAudio,
  readStoredAudioSettings,
} from '../scene3d/backgroundAudio'
import type { VirtualScreensSnapshot } from '../scene3d/challengeLayout'
import { DEFAULT_ZEBRA_REEL_ID, getZebraReelById } from '../scene3d/config'
import { mountSceneEngine } from '../scene3d/createSceneEngine'
import { SceneHud } from '../scene3d/SceneHud'
import type {
  BarcodeScanEvent,
  FocusViewId,
  HeldItemMode,
  OfficeGoogleLoginState,
  ScannerTargetId,
  SceneController,
  ShowroomChallengeProgress,
  ZebraMediaInfo,
  ZebraReelId,
} from '../scene3d/types'

const INITIAL_CHALLENGE_PROGRESS: ShowroomChallengeProgress = {
  login: false,
  pickFromShelf: false,
  scan: false,
  printReceipt: false,
}
import '../threeD.css'

export function ThreeDRoute() {
  const stageRef = useRef<HTMLDivElement>(null)
  const cssLayerRef = useRef<HTMLDivElement>(null)
  const webglCanvasRef = useRef<HTMLCanvasElement>(null)

  const moveStickRef = useRef<HTMLDivElement>(null)
  const moveKnobRef = useRef<HTMLDivElement>(null)
  const moveMirrorRef = useRef<HTMLDivElement>(null)
  const moveMirrorDotRef = useRef<HTMLDivElement>(null)

  const aimStickRef = useRef<HTMLDivElement>(null)
  const aimKnobRef = useRef<HTMLDivElement>(null)
  const aimMirrorRef = useRef<HTMLDivElement>(null)
  const aimMirrorDotRef = useRef<HTMLDivElement>(null)

  const zoomCtrlRef = useRef<HTMLDivElement>(null)
  const zoomKnobRef = useRef<HTMLDivElement>(null)

  const laserReticleRef = useRef<HTMLDivElement>(null)
  const scannerPreviewCanvasRef = useRef<HTMLCanvasElement>(null)
  const officeLoginOverlayRef = useRef<HTMLDivElement>(null)
  const officeLoginHintRef = useRef<HTMLButtonElement>(null)
  const virtualScreensListenerRef = useRef<
    ((snapshot: VirtualScreensSnapshot) => void) | null
  >(null)
  const lastVirtualScreensRef = useRef<VirtualScreensSnapshot | null>(null)
  const audioMutedRef = useRef(false)

  const controllerRef = useRef<SceneController | null>(null)
  const bgAudioRef = useRef<BackgroundAudioController | null>(null)

  const [isTouchMode, setIsTouchMode] = useState(false)
  const [activeView, setActiveView] = useState<FocusViewId | null>('total')
  const [fullscreenTabletId, setFullscreenTabletId] = useState<string | null>(
    null,
  )
  const [isAudioMuted, setIsAudioMuted] = useState(false)
  const [heldMode, setHeldMode] = useState<HeldItemMode>('none')
  const [scannerTarget, setScannerTarget] =
    useState<ScannerTargetId>('pos-center')
  const [lastScan, setLastScan] = useState<BarcodeScanEvent | null>(null)
  const [zebraMedia, setZebraMedia] = useState<ZebraMediaInfo>(() =>
    getZebraReelById(DEFAULT_ZEBRA_REEL_ID),
  )
  const [isReelPickerOpen, setIsReelPickerOpen] = useState(false)
  const [officeGoogleLogin, setOfficeGoogleLogin] =
    useState<OfficeGoogleLoginState | null>(null)
  const [challengeProgress, setChallengeProgress] =
    useState<ShowroomChallengeProgress>(INITIAL_CHALLENGE_PROGRESS)

  useEffect(() => {
    const stageEl = stageRef.current
    const cssLayerEl = cssLayerRef.current
    const canvasEl = webglCanvasRef.current
    if (!stageEl || !cssLayerEl || !canvasEl) return

    const touchCapable =
      window.matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0
    setIsTouchMode(touchCapable)

    const storedAudio = readStoredAudioSettings()
    audioMutedRef.current = storedAudio.muted
    setIsAudioMuted(storedAudio.muted)

    const controller = mountSceneEngine({
      stageEl,
      cssLayerEl,
      canvasEl,
      touchCapable,
      stickRefs: {
        moveStickRef,
        moveKnobRef,
        moveMirrorRef,
        moveMirrorDotRef,
        aimStickRef,
        aimKnobRef,
        aimMirrorRef,
        aimMirrorDotRef,
        zoomCtrlRef,
        zoomKnobRef,
      },
      laserReticleRef,
      scannerPreviewCanvasRef,
      officeLoginOverlayRef,
      officeLoginHintRef,
      isAudioMuted: () => audioMutedRef.current,
      callbacks: {
        onActiveViewChange: setActiveView,
        onFullscreenTabletChange: setFullscreenTabletId,
        onDrawerChange: () => {},
        onZebraReelChange: setZebraMedia,
        onZebraReelPickerOpen: () => setIsReelPickerOpen(true),
        onHeldModeChange: (mode) => {
          setHeldMode(mode)
          if (mode !== 'scanner') {
            setLastScan(null)
          }
        },
        onBarcodeScan: setLastScan,
        onScannerTargetChange: setScannerTarget,
        onOfficeGoogleLoginChange: setOfficeGoogleLogin,
        onChallengeAdvance: (step) => {
          setChallengeProgress((prev) =>
            prev[step] ? prev : { ...prev, [step]: true },
          )
        },
        onVirtualScreensChange: (snapshot) => {
          lastVirtualScreensRef.current = snapshot
          virtualScreensListenerRef.current?.(snapshot)
        },
      },
    })

    const bgAudio = mountBackgroundAudio('/Irish_Coffee.mp3', {
      initialMuted: storedAudio.muted,
    })
    bgAudioRef.current = bgAudio
    controllerRef.current = controller

    return () => {
      bgAudio.dispose()
      bgAudioRef.current = null
      controller.dispose()
      controllerRef.current = null
    }
  }, [])

  const stickRefs = {
    moveStickRef,
    moveKnobRef,
    moveMirrorRef,
    moveMirrorDotRef,
    aimStickRef,
    aimKnobRef,
    aimMirrorRef,
    aimMirrorDotRef,
    zoomCtrlRef,
    zoomKnobRef,
  }

  const isScreenFocusBlur =
    (activeView === 'left' || activeView === 'center' || activeView === 'right') &&
    heldMode === 'none'
  const isDrawerFocusBlur = activeView === 'drawer' && heldMode === 'none'

  useEffect(() => {
    bgAudioRef.current?.setDucked(isScreenFocusBlur)
  }, [isScreenFocusBlur])

  const handleToggleAudioMute = () => {
    setIsAudioMuted((prev) => {
      const next = !prev
      audioMutedRef.current = next
      bgAudioRef.current?.setMuted(next)
      return next
    })
  }

  const handleSelectZebraReel = (reelId: ZebraReelId) => {
    controllerRef.current?.setZebraReel(reelId)
    setIsReelPickerOpen(false)
  }

  return (
    <div
      class={`scene3d-page ${isTouchMode ? 'is-touch' : ''} ${
        fullscreenTabletId ? 'is-screen-fullscreen' : ''
      }`}
    >
      <div
        ref={stageRef}
        class="scene3d-stage is-cursor-mode"
      >
        <div ref={cssLayerRef} class="scene3d-css-layer" />
        <canvas ref={webglCanvasRef} class="scene3d-webgl-layer" />
        <div
          class={`scene3d-drawer-blur ${isDrawerFocusBlur ? 'is-visible' : ''}`}
          aria-hidden="true"
        />

        <SceneHud
          isAudioMuted={isAudioMuted}
          activeView={activeView}
          heldMode={heldMode}
          scannerTarget={scannerTarget}
          lastScan={lastScan}
          zebraMedia={zebraMedia}
          isReelPickerOpen={isReelPickerOpen}
          officeGoogleLogin={officeGoogleLogin}
          challengeProgress={challengeProgress}
          virtualScreensListenerRef={virtualScreensListenerRef}
          lastVirtualScreensRef={lastVirtualScreensRef}
          hudLayoutKey={`${fullscreenTabletId ?? ''}|${heldMode}|${officeGoogleLogin?.waiting ? 1 : 0}|${isReelPickerOpen ? 1 : 0}`}
          stickRefs={stickRefs}
          laserReticleRef={laserReticleRef}
          scannerPreviewCanvasRef={scannerPreviewCanvasRef}
          officeLoginOverlayRef={officeLoginOverlayRef}
          officeLoginHintRef={officeLoginHintRef}
          onSelectView={(view) => controllerRef.current?.navigateToView(view)}
          onToggleAudioMute={handleToggleAudioMute}
          onSelectZebraReel={handleSelectZebraReel}
          onCloseReelPicker={() => setIsReelPickerOpen(false)}
          onRotateHeldLabel={() => controllerRef.current?.rotateHeldLabel()}
          onDropHeldItem={() => controllerRef.current?.dropHeldItem()}
          onToggleScanner={() => controllerRef.current?.toggleScanner()}
          onSelectScannerTarget={(target) =>
            controllerRef.current?.setScannerTarget(target)
          }
          onStartOfficeGoogleLogin={(payload) =>
            controllerRef.current?.startOfficeGoogleLogin(payload)
          }
          onSyncOfficeLoginOverlay={() =>
            controllerRef.current?.syncOfficeLoginOverlay()
          }
          onResetChallenge={() =>
            setChallengeProgress(INITIAL_CHALLENGE_PROGRESS)
          }
        />
      </div>
    </div>
  )
}

export default ThreeDRoute
