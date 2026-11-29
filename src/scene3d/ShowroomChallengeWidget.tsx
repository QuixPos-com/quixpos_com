import { useEffect, useRef, useState } from 'preact/hooks'
import type {
  NavPresetId,
  ShowroomChallengeProgress,
  ShowroomChallengeStepId,
} from './types'

export interface ShowroomChallengeWidgetProps {
  progress: ShowroomChallengeProgress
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

export function ShowroomChallengeWidget({
  progress,
  onReset,
  onSelectView,
}: ShowroomChallengeWidgetProps) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth <= 720
  })
  const [toast, setToast] = useState<{
    title: string
    subtitle: string
    allDone: boolean
  } | null>(null)

  const prevProgressRef = useRef<ShowroomChallengeProgress>(progress)
  const toastTimerRef = useRef<number | null>(null)

  const doneCount = CHALLENGE_STEPS.reduce(
    (sum, step) => sum + (progress[step.id] ? 1 : 0),
    0,
  )
  const totalCount = CHALLENGE_STEPS.length
  const allDone = doneCount === totalCount
  const nextStepId =
    CHALLENGE_STEPS.find((step) => !progress[step.id])?.id ?? null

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

  if (allDone && !toast) {
    return null
  }

  return (
    <div
      class={`scene3d-challenge ${collapsed ? 'is-collapsed' : ''} ${
        allDone ? 'is-complete' : ''
      }`}
      role="region"
      aria-label="Showroom Mini-Challenge"
    >
      {!allDone &&
        (collapsed ? (
          <button
            type="button"
            class="scene3d-pill scene3d-challenge-pill"
            onClick={() => setCollapsed(false)}
            aria-expanded="false"
            title="Challenge-Fortschritt anzeigen"
          >
            <span class="scene3d-challenge-trophy" aria-hidden="true">
              ◈
            </span>
            <span>Challenge</span>
            <span class="scene3d-challenge-badge">
              {doneCount}/{totalCount}
            </span>
          </button>
        ) : (
          <div class="scene3d-challenge-card">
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
                  onClick={() => setCollapsed(true)}
                  title="Minimieren"
                  aria-label="Challenge minimieren"
                  aria-expanded="true"
                >
                  ▾
                </button>
              </div>
            </div>

            <div class="scene3d-challenge-bar" aria-hidden="true">
              <div
                class="scene3d-challenge-bar-fill"
                style={{ width: `${(doneCount / totalCount) * 100}%` }}
              />
            </div>

            <ul class="scene3d-challenge-list">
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
                        if (!done) onSelectView(step.view)
                      }}
                      disabled={done}
                      title={done ? 'Abgeschlossen' : 'Zur passenden Ansicht wechseln'}
                    >
                      <span class="scene3d-challenge-check" aria-hidden="true">
                        {done ? (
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
                        ) : null}
                      </span>
                      <span class="scene3d-challenge-label">{step.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}

      {toast && (
        <div
          class={`scene3d-challenge-toast ${toast.allDone ? 'is-all-done' : ''}`}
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
