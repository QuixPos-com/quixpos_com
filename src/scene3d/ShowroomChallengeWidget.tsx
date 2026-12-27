import type { RefObject } from 'preact'
import { useCallback, useEffect, useRef, useState } from 'preact/hooks'
import {
  type ChallengeLayoutMode,
  type ChallengePlacement,
  type HudObstacleInfo,
  type Rect2D,
  type Size2D,
  solveChallengePlacement,
  type VirtualScreensSnapshot,
} from './challengeLayout'
import type {
  NavPresetId,
  ShowroomChallengeProgress,
  ShowroomChallengeStepId,
} from './types'

export interface ShowroomChallengeWidgetProps {
  progress: ShowroomChallengeProgress
  virtualScreensListenerRef?: RefObject<
    ((snapshot: VirtualScreensSnapshot) => void) | null
  >
  lastVirtualScreensRef?: RefObject<VirtualScreensSnapshot | null>
  hudLayoutKey?: string
  onReset: () => void
  onSelectView: (view: NavPresetId) => void
}

interface ChallengeStepSpec {
  id: ShowroomChallengeStepId
  label: string
  toastText: string
  view: NavPresetId
}

const CHALLENGE_STEPS: readonly ChallengeStepSpec[] = [
  {
    id: 'login',
    label: 'Anmelden',
    toastText: 'Anmeldung abgeschlossen',
    view: 'left',
  },
  {
    id: 'pickFromShelf',
    label: 'Aus dem Regal nehmen',
    toastText: 'Artikel vom Regal geholt',
    view: 'total',
  },
  {
    id: 'scan',
    label: 'Scannen',
    toastText: 'Barcode erfolgreich gescannt',
    view: 'total',
  },
  {
    id: 'printReceipt',
    label: 'Kassenbon drucken',
    toastText: 'Kassenbon gedruckt',
    view: 'center',
  },
]

const EMPTY_HUD_INFO: HudObstacleInfo = {
  obstacles: [],
  topGroupRect: null,
  topNavRect: null,
  leftControlsTop: null,
  rightControlsTop: null,
  bottomCenterTop: null,
}

function readVisibleLocalRect(
  el: Element | null,
  stageRect: DOMRect,
  padTop = 0,
  padBottom = 0,
  padX = 0,
): Rect2D | null {
  if (!el || !(el instanceof HTMLElement)) return null
  const style = window.getComputedStyle(el)
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    Number(style.opacity) < 0.05
  ) {
    return null
  }
  const r = el.getBoundingClientRect()
  if (r.width < 2 || r.height < 2) return null
  return {
    left: r.left - stageRect.left - padX,
    top: r.top - stageRect.top - padTop,
    right: r.right - stageRect.left + padX,
    bottom: r.bottom - stageRect.top + padBottom,
  }
}

function measureStaticHudObstacles(stageEl: HTMLElement): HudObstacleInfo {
  const stageRect = stageEl.getBoundingClientRect()
  if (stageRect.width <= 0 || stageRect.height <= 0) return EMPTY_HUD_INFO

  const root = stageEl.parentElement ?? stageEl
  const obstacles: Rect2D[] = []

  const topGroupRect = readVisibleLocalRect(
    root.querySelector('.scene3d-hud-group'),
    stageRect,
    2,
    2,
    2,
  )
  if (topGroupRect) obstacles.push(topGroupRect)

  const topNavRect = readVisibleLocalRect(
    root.querySelector('.scene3d-hud-nav'),
    stageRect,
    2,
    2,
    2,
  )
  if (topNavRect) obstacles.push(topNavRect)

  let leftControlsTop: number | null = null
  for (const sel of ['.scene3d-stick.is-left', '.scene3d-zoom-ctrl']) {
    const r = readVisibleLocalRect(root.querySelector(sel), stageRect, 24, 2, 4)
    if (r) {
      obstacles.push(r)
      leftControlsTop =
        leftControlsTop === null ? r.top : Math.min(leftControlsTop, r.top)
    }
  }

  let rightControlsTop: number | null = null
  for (const sel of ['.scene3d-stick.is-right', '.scene3d-scanner-btn']) {
    const r = readVisibleLocalRect(root.querySelector(sel), stageRect, 24, 2, 4)
    if (r) {
      obstacles.push(r)
      rightControlsTop =
        rightControlsTop === null ? r.top : Math.min(rightControlsTop, r.top)
    }
  }

  let bottomCenterTop: number | null = null
  for (const sel of [
    '.scene3d-hud-bottom',
    '.scene3d-office-login-hint.is-visible',
  ]) {
    const r = readVisibleLocalRect(root.querySelector(sel), stageRect, 2, 2, 4)
    if (r) {
      obstacles.push(r)
      bottomCenterTop =
        bottomCenterTop === null ? r.top : Math.min(bottomCenterTop, r.top)
    }
  }

  const recNodes = root.querySelectorAll('.rec3d-bar, .rec3d-alert')
  for (const el of Array.from(recNodes)) {
    const r = readVisibleLocalRect(el, stageRect, 2, 2, 4)
    if (r) obstacles.push(r)
  }

  return {
    obstacles,
    topGroupRect,
    topNavRect,
    leftControlsTop,
    rightControlsTop,
    bottomCenterTop,
  }
}

function placementsEqual(
  a: ChallengePlacement | null,
  b: ChallengePlacement,
): boolean {
  if (!a) return false
  return (
    a.mode === b.mode &&
    a.dock === b.dock &&
    a.alignX === b.alignX &&
    a.toastSide === b.toastSide &&
    a.autoCompacted === b.autoCompacted &&
    Math.abs(a.x - b.x) < 2 &&
    Math.abs(a.y - b.y) < 2
  )
}

function CheckMarkSvg() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="11"
      height="11"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <polyline points="3.2 8.4 6.5 11.6 12.8 4.6" />
    </svg>
  )
}

export function ShowroomChallengeWidget({
  progress,
  virtualScreensListenerRef,
  lastVirtualScreensRef,
  hudLayoutKey,
  onReset,
  onSelectView,
}: ShowroomChallengeWidgetProps) {
  const [userCollapsed, setUserCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth <= 720
  })
  const [peekOpen, setPeekOpen] = useState(false)
  const [toast, setToast] = useState<{
    title: string
    subtitle: string
    allDone: boolean
  } | null>(null)
  const [placement, setPlacement] = useState<ChallengePlacement | null>(null)
  const [hasAnimatedOnce, setHasAnimatedOnce] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement | null>(null)
  const prevProgressRef = useRef<ShowroomChallengeProgress>(progress)
  const toastTimerRef = useRef<number | null>(null)

  const latestSnapshotRef = useRef<VirtualScreensSnapshot | null>(
    lastVirtualScreensRef?.current ?? null,
  )
  const placementRef = useRef<ChallengePlacement | null>(null)
  const hudCacheRef = useRef<HudObstacleInfo>(EMPTY_HUD_INFO)
  const hudDirtyRef = useRef(true)
  const lastHudStageKeyRef = useRef('')
  const measuredSizesRef = useRef<Partial<Record<ChallengeLayoutMode, Size2D>>>(
    {},
  )

  const doneCount = CHALLENGE_STEPS.reduce(
    (sum, step) => sum + (progress[step.id] ? 1 : 0),
    0,
  )
  const totalCount = CHALLENGE_STEPS.length
  const allDone = doneCount === totalCount
  const nextStep = CHALLENGE_STEPS.find((step) => !progress[step.id]) ?? null
  const nextStepId = nextStep?.id ?? null
  const nextStepLabelLen = nextStep?.label.length ?? 10
  const hasResetButton = doneCount > 0
  const toastOnly = allDone && toast !== null

  const solverMetaRef = useRef({
    userCollapsed,
    hasResetButton,
    nextStepLabelLen,
    toastOnly,
  })
  solverMetaRef.current = {
    userCollapsed,
    hasResetButton,
    nextStepLabelLen,
    toastOnly,
  }

  // Clear cached widths for dynamic-width modes when their content changes
  useEffect(() => {
    delete measuredSizesRef.current.bar
  }, [hasResetButton])

  useEffect(() => {
    delete measuredSizesRef.current['pill-next']
  }, [nextStepId])

  const recomputePlacement = useCallback(
    (snapshotOverride?: VirtualScreensSnapshot | null, forceHudRead = false) => {
      const snap = snapshotOverride ?? latestSnapshotRef.current
      if (!snap || snap.stageWidth <= 0 || snap.stageHeight <= 0) return null

      const stageKey = `${snap.stageWidth}x${snap.stageHeight}:${snap.isFullscreenScreen ? 1 : 0}`
      if (forceHudRead || hudDirtyRef.current || stageKey !== lastHudStageKeyRef.current) {
        const stageEl = rootRef.current?.closest<HTMLElement>('.scene3d-stage') ?? null
        if (stageEl) {
          hudCacheRef.current = measureStaticHudObstacles(stageEl)
          hudDirtyRef.current = false
          lastHudStageKeyRef.current = stageKey
        }
      }

      const baseHud = hudCacheRef.current
      const hud: HudObstacleInfo = snap.officeLoginRect
        ? {
            ...baseHud,
            obstacles: [...baseHud.obstacles, snap.officeLoginRect],
          }
        : baseHud

      const meta = solverMetaRef.current
      const next = solveChallengePlacement({
        stageWidth: snap.stageWidth,
        stageHeight: snap.stageHeight,
        screens: snap.screens,
        destScreens: snap.isTweening ? snap.destScreens : null,
        hud,
        userCollapsed: meta.userCollapsed,
        hasResetButton: meta.hasResetButton,
        nextStepLabelLength: meta.nextStepLabelLen,
        toastOnly: meta.toastOnly,
        measuredSizes: measuredSizesRef.current,
        prev: placementRef.current,
      })

      if (!placementsEqual(placementRef.current, next)) {
        placementRef.current = next
        setPlacement(next)
      }
      return next
    },
    [],
  )

  // Subscribe to live 3D virtual screen bounds (zero re-renders unless placement changes)
  useEffect(() => {
    const handler = (snapshot: VirtualScreensSnapshot) => {
      latestSnapshotRef.current = snapshot
      recomputePlacement(snapshot, false)
    }

    if (virtualScreensListenerRef) {
      virtualScreensListenerRef.current = handler
    }

    const existing = lastVirtualScreensRef?.current ?? latestSnapshotRef.current
    if (existing) {
      latestSnapshotRef.current = existing
      recomputePlacement(existing, true)
    }

    return () => {
      if (
        virtualScreensListenerRef &&
        virtualScreensListenerRef.current === handler
      ) {
        virtualScreensListenerRef.current = null
      }
    }
  }, [virtualScreensListenerRef, lastVirtualScreensRef, recomputePlacement])

  // Enable smooth glide transitions right after the first real placement commits
  useEffect(() => {
    if (!placement || hasAnimatedOnce || typeof window === 'undefined') return
    const raf = window.requestAnimationFrame(() => {
      setHasAnimatedOnce(true)
    })
    return () => window.cancelAnimationFrame(raf)
  }, [placement, hasAnimatedOnce])

  // Refresh HUD obstacle rects when surrounding HUD chrome changes or resizes
  useEffect(() => {
    hudDirtyRef.current = true
    if (typeof window === 'undefined') return
    const raf = window.requestAnimationFrame(() => {
      recomputePlacement(null, true)
    })
    return () => window.cancelAnimationFrame(raf)
  }, [hudLayoutKey, userCollapsed, hasResetButton, nextStepId, toastOnly, recomputePlacement])

  // Observe top HUD / window resize so wrapped nav bars are accounted for immediately
  useEffect(() => {
    if (typeof window === 'undefined') return
    const scheduleRefresh = () => {
      hudDirtyRef.current = true
      window.requestAnimationFrame(() => {
        recomputePlacement(null, true)
      })
    }
    window.addEventListener('resize', scheduleRefresh)

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      const stageEl = rootRef.current?.closest<HTMLElement>('.scene3d-stage') ?? null
      const topHudEl = stageEl?.querySelector<HTMLElement>('.scene3d-hud-top') ?? null
      if (topHudEl) {
        ro = new ResizeObserver(scheduleRefresh)
        ro.observe(topHudEl)
      }
    }

    return () => {
      window.removeEventListener('resize', scheduleRefresh)
      ro?.disconnect()
    }
  }, [recomputePlacement])

  // Measure actual rendered surface dimensions for the active mode
  const activeMode: ChallengeLayoutMode =
    placement?.mode ?? (userCollapsed ? 'pill' : 'card')

  useEffect(() => {
    if (allDone) return
    const el = surfaceRef.current
    if (!el || typeof window === 'undefined') return

    const syncMeasured = () => {
      const w = Math.ceil(el.offsetWidth)
      const h = Math.ceil(el.offsetHeight)
      if (w < 12 || h < 12) return
      const prev = measuredSizesRef.current[activeMode]
      if (!prev || Math.abs(prev.width - w) >= 3 || Math.abs(prev.height - h) >= 3) {
        measuredSizesRef.current[activeMode] = { width: w, height: h }
        recomputePlacement(null, false)
      }
    }

    const raf = window.requestAnimationFrame(syncMeasured)
    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncMeasured)
      ro.observe(el)
    }

    return () => {
      window.cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [activeMode, allDone, hasResetButton, nextStepId, recomputePlacement])

  // Automatically close temporary peek popover when space opens up or user collapses
  useEffect(() => {
    if (peekOpen && (!placement?.autoCompacted || userCollapsed || allDone)) {
      setPeekOpen(false)
    }
  }, [peekOpen, placement?.autoCompacted, userCollapsed, allDone])

  // Dismiss temporary peek popover on outside click or Escape
  useEffect(() => {
    if (!peekOpen || typeof window === 'undefined') return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (target && rootRef.current && !rootRef.current.contains(target)) {
        setPeekOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPeekOpen(false)
      }
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [peekOpen])

  // Toast notifications when challenge steps unlock
  useEffect(() => {
    const prev = prevProgressRef.current
    prevProgressRef.current = progress

    if (doneCount === 0) {
      if (toastTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(toastTimerRef.current)
        toastTimerRef.current = null
      }
      setToast(null)
      return
    }

    const unlocked = CHALLENGE_STEPS.filter(
      (step) => progress[step.id] && !prev[step.id],
    )
    if (unlocked.length === 0) return

    const latest = unlocked[unlocked.length - 1]
    const finishedAll = CHALLENGE_STEPS.every((s) => progress[s.id])
    setToast({
      title: finishedAll ? 'Alle Erfolge abgeschlossen!' : 'Erfolg freigeschaltet',
      subtitle: finishedAll ? '4 / 4 · Showroom gemeistert' : latest.toastText,
      allDone: finishedAll,
    })

    if (toastTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(toastTimerRef.current)
    }
    if (typeof window !== 'undefined') {
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null)
        toastTimerRef.current = null
      }, finishedAll ? 4200 : 2800)
    }
  }, [progress])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const handleMinimize = () => {
    setPeekOpen(false)
    setUserCollapsed(true)
  }

  const handleExpandFromPill = () => {
    if (userCollapsed) {
      solverMetaRef.current = { ...solverMetaRef.current, userCollapsed: false }
      setUserCollapsed(false)
      const next = recomputePlacement(null, false)
      if (next?.autoCompacted) {
        setPeekOpen(true)
      }
      return
    }
    setPeekOpen((prev) => !prev)
  }

  const handleSelectStep = (view: NavPresetId) => {
    setPeekOpen(false)
    onSelectView(view)
  }

  const isCollapsedStyle =
    activeMode === 'pill' || activeMode === 'mini-pill' || activeMode === 'pill-next'
  const alignX = placement?.alignX ?? 'left'
  const toastSide = placement?.toastSide ?? 'below'
  const positionedStyle = placement
    ? {
        transform: `translate3d(${placement.x}px, ${placement.y}px, 0)`,
      }
    : undefined

  // Compute safe popover direction when peeking from an auto-compacted pill
  const peekPopoverSide =
    placement &&
    latestSnapshotRef.current &&
    placement.y + placement.height + 190 > latestSnapshotRef.current.stageHeight
      ? 'above'
      : 'below'

  if (allDone && !toast) {
    return null
  }

  const renderChecklistCard = (isGrid: boolean, isPeek = false) => (
    <div
      ref={isPeek ? undefined : surfaceRef}
      class={`scene3d-challenge-card ${isGrid ? 'is-grid' : ''} ${
        isPeek ? `is-peek is-peek-${peekPopoverSide} is-align-${alignX}` : ''
      }`}
    >
      <div class="scene3d-challenge-head">
        <div class="scene3d-challenge-title-row">
          <span class="scene3d-challenge-trophy" aria-hidden="true">
            ◈
          </span>
          <span class="scene3d-challenge-title">Mini-Challenge</span>
        </div>
        <div class="scene3d-challenge-actions">
          <span class="scene3d-challenge-badge">
            {doneCount}/{totalCount}
          </span>
          {doneCount > 0 && (
            <button
              type="button"
              class="scene3d-challenge-icon-btn"
              onClick={onReset}
              title="Challenge zurücksetzen"
              aria-label="Challenge zurücksetzen"
            >
              ↺
            </button>
          )}
          <button
            type="button"
            class="scene3d-challenge-icon-btn"
            onClick={isPeek ? () => setPeekOpen(false) : handleMinimize}
            title={isPeek ? 'Schließen' : 'Minimieren'}
            aria-label={isPeek ? 'Challenge-Übersicht schließen' : 'Challenge minimieren'}
            aria-expanded="true"
          >
            {isPeek ? '✕' : '▾'}
          </button>
        </div>
      </div>

      <div class="scene3d-challenge-bar" aria-hidden="true">
        <div
          class="scene3d-challenge-bar-fill"
          style={{ width: `${(doneCount / totalCount) * 100}%` }}
        />
      </div>

      <ul class={`scene3d-challenge-list ${isGrid ? 'is-grid' : ''}`}>
        {CHALLENGE_STEPS.map((step) => {
          const done = progress[step.id]
          const isNext = step.id === nextStepId
          return (
            <li key={step.id}>
              <button
                type="button"
                class={`scene3d-challenge-item ${done ? 'is-done' : ''} ${
                  isNext ? 'is-next' : ''
                }`}
                onClick={() => {
                  if (!done) handleSelectStep(step.view)
                }}
                disabled={done}
                title={done ? 'Abgeschlossen' : 'Zur passenden Ansicht wechseln'}
              >
                <span class="scene3d-challenge-check" aria-hidden="true">
                  {done ? <CheckMarkSvg /> : null}
                </span>
                <span class="scene3d-challenge-label">{step.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )

  const isBottomDock =
    placement?.dock === 'bottom-center' ||
    placement?.dock === 'bottom-left' ||
    placement?.dock === 'bottom-right'

  return (
    <div
      ref={rootRef}
      data-challenge-mode={activeMode}
      data-challenge-dock={placement?.dock ?? 'default'}
      class={`scene3d-challenge is-mode-${activeMode} is-align-${alignX} ${
        isCollapsedStyle ? 'is-collapsed' : ''
      } ${isBottomDock ? 'is-bottom-dock' : ''} ${
        allDone ? 'is-complete' : ''
      } ${placement ? 'is-positioned' : ''} ${
        hasAnimatedOnce ? 'is-animated' : ''
      }`}
      style={positionedStyle}
      role="region"
      aria-label="Showroom Mini-Challenge"
    >
      {!allDone && activeMode === 'card' && renderChecklistCard(false)}

      {!allDone && activeMode === 'grid' && renderChecklistCard(true)}

      {!allDone && activeMode === 'bar' && (
        <div ref={surfaceRef} class="scene3d-challenge-strip">
          <div class="scene3d-challenge-strip-head" title="Mini-Challenge">
            <span class="scene3d-challenge-trophy" aria-hidden="true">
              ◈
            </span>
            <span class="scene3d-challenge-badge">
              {doneCount}/{totalCount}
            </span>
          </div>

          <ul class="scene3d-challenge-strip-list">
            {CHALLENGE_STEPS.map((step) => {
              const done = progress[step.id]
              const isNext = step.id === nextStepId
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    class={`scene3d-challenge-strip-item ${done ? 'is-done' : ''} ${
                      isNext ? 'is-next' : ''
                    }`}
                    onClick={() => {
                      if (!done) handleSelectStep(step.view)
                    }}
                    disabled={done}
                    title={done ? 'Abgeschlossen' : 'Zur passenden Ansicht wechseln'}
                  >
                    <span class="scene3d-challenge-check" aria-hidden="true">
                      {done ? <CheckMarkSvg /> : null}
                    </span>
                    <span class="scene3d-challenge-label">{step.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div class="scene3d-challenge-actions">
            {doneCount > 0 && (
              <button
                type="button"
                class="scene3d-challenge-icon-btn"
                onClick={onReset}
                title="Challenge zurücksetzen"
                aria-label="Challenge zurücksetzen"
              >
                ↺
              </button>
            )}
            <button
              type="button"
              class="scene3d-challenge-icon-btn"
              onClick={handleMinimize}
              title="Minimieren"
              aria-label="Challenge minimieren"
              aria-expanded="true"
            >
              ▾
            </button>
          </div>

          <div class="scene3d-challenge-strip-progress" aria-hidden="true">
            <div
              class="scene3d-challenge-bar-fill"
              style={{ width: `${(doneCount / totalCount) * 100}%` }}
            />
          </div>
        </div>
      )}

      {!allDone && activeMode === 'pill-next' && (
        <div ref={surfaceRef} class="scene3d-challenge-pill-next">
          <button
            type="button"
            class="scene3d-challenge-pill-next-toggle"
            onClick={handleExpandFromPill}
            aria-expanded={peekOpen}
            title="Alle Challenge-Schritte anzeigen"
          >
            <span class="scene3d-challenge-trophy" aria-hidden="true">
              ◈
            </span>
            <span class="scene3d-challenge-badge">
              {doneCount}/{totalCount}
            </span>
          </button>

          {nextStep && (
            <button
              type="button"
              class="scene3d-challenge-pill-next-step"
              onClick={() => handleSelectStep(nextStep.view)}
              title={`Nächster Schritt: ${nextStep.label}`}
            >
              <span class="scene3d-challenge-check is-dot" aria-hidden="true" />
              <span class="scene3d-challenge-label">{nextStep.label}</span>
            </button>
          )}
        </div>
      )}

      {!allDone && (activeMode === 'pill' || activeMode === 'mini-pill') && (
        <div ref={surfaceRef} class="scene3d-challenge-pill-wrap">
          <button
            type="button"
            class={`scene3d-pill scene3d-challenge-pill ${
              activeMode === 'mini-pill' ? 'is-mini' : ''
            }`}
            onClick={handleExpandFromPill}
            aria-expanded={peekOpen}
            title={
              nextStep
                ? `Mini-Challenge (${doneCount}/${totalCount}) · Nächster Schritt: ${nextStep.label}`
                : 'Challenge-Fortschritt anzeigen'
            }
          >
            <span class="scene3d-challenge-trophy" aria-hidden="true">
              ◈
            </span>
            {activeMode === 'pill' && <span>Challenge</span>}
            <span class="scene3d-challenge-badge">
              {doneCount}/{totalCount}
            </span>
          </button>
        </div>
      )}

      {!allDone && peekOpen && isCollapsedStyle && renderChecklistCard(false, true)}

      {toast && (
        <div
          class={`scene3d-challenge-toast ${toast.allDone ? 'is-all-done' : ''} ${
            allDone
              ? 'is-standalone'
              : `is-attached is-side-${toastSide} is-align-${alignX}`
          }`}
          role="status"
          aria-live="polite"
        >
          <span class="scene3d-challenge-toast-icon" aria-hidden="true">
            {toast.allDone ? '★' : '✓'}
          </span>
          <div class="scene3d-challenge-toast-text">
            <div class="scene3d-challenge-toast-title">{toast.title}</div>
            <div class="scene3d-challenge-toast-sub">{toast.subtitle}</div>
          </div>
        </div>
      )}
    </div>
  )
}
