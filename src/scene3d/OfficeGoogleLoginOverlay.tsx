import type { RefObject } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import {
  clearUserAction,
  initAndRenderGsiButton,
  loadGsi,
  markUserActionStart,
  registerAuthCallback,
} from '../gsi'
import type { OfficeGoogleLoginState } from './types'

export interface OfficeGoogleLoginOverlayProps {
  loginState: OfficeGoogleLoginState | null
  overlayRef: RefObject<HTMLDivElement | null>
  hintRef: RefObject<HTMLButtonElement | null>
  onStartGoogleLogin: (payload?: {
    credential?: string
    idToken?: string
  }) => void
  onFocusOffice: () => void
  onSyncOverlay: () => void
}

function formatOriginHost(origin?: string): string {
  if (!origin) return 'dashdemo.quixpos.com'
  try {
    return new URL(origin).host || origin
  } catch {
    return origin
  }
}

function GoogleLogoSvg() {
  return (
    <svg
      class="scene3d-google-icon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  )
}

export function OfficeGoogleLoginOverlay({
  loginState,
  overlayRef,
  hintRef,
  onStartGoogleLogin,
  onFocusOffice,
  onSyncOverlay,
}: OfficeGoogleLoginOverlayProps) {
  const gsiBtnRef = useRef<HTMLDivElement>(null)
  const submitTimerRef = useRef<number | null>(null)
  const startLoginRef = useRef(onStartGoogleLogin)
  startLoginRef.current = onStartGoogleLogin
  const syncOverlayRef = useRef(onSyncOverlay)
  syncOverlayRef.current = onSyncOverlay
  const [collapsed, setCollapsed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fedcmBlocked, setFedcmBlocked] = useState(false)

  const waiting = Boolean(loginState?.waiting)
  const clientId = loginState?.googleClientId ?? ''

  const clearSubmitTimer = () => {
    if (submitTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(submitTimerRef.current)
      submitTimerRef.current = null
    }
  }

  const handleCredential = (credential: string) => {
    clearUserAction()
    setError('')
    setFedcmBlocked(false)
    setSubmitting(true)
    clearSubmitTimer()
    if (typeof window !== 'undefined') {
      submitTimerRef.current = window.setTimeout(() => {
        setSubmitting(false)
      }, 8000)
    }
    startLoginRef.current({ credential, idToken: credential })
  }

  useEffect(() => {
    if (!waiting) {
      clearSubmitTimer()
      clearUserAction()
      setCollapsed(false)
      setSubmitting(false)
      setError('')
      setFedcmBlocked(false)
      return
    }
    setCollapsed(false)
    setError('')
    setFedcmBlocked(false)
  }, [waiting])

  useEffect(() => {
    syncOverlayRef.current()
  }, [waiting, clientId, collapsed, fedcmBlocked, error, submitting])

  useEffect(() => {
    if (!waiting || !clientId || !gsiBtnRef.current) return
    let cancelled = false
    loadGsi()
      .then(() => {
        if (cancelled || !gsiBtnRef.current) return
        initAndRenderGsiButton(clientId, gsiBtnRef.current, handleCredential)
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : 'Google-Anmeldung konnte nicht geladen werden',
          )
        }
      })

    return () => {
      cancelled = true
      clearSubmitTimer()
      registerAuthCallback(null)
    }
  }, [waiting, clientId])

  const handleGoogleClick = () => {
    if (submitting) return
    setError('')
    setFedcmBlocked(false)

    if (!clientId) {
      onStartGoogleLogin()
      return
    }

    markUserActionStart(() => setFedcmBlocked(true))
    const roleBtn =
      gsiBtnRef.current?.querySelector<HTMLElement>('div[role="button"]')
    if (roleBtn) {
      roleBtn.click()
      return
    }

    loadGsi()
      .then(() => {
        if (!clientId || !gsiBtnRef.current) return
        initAndRenderGsiButton(clientId, gsiBtnRef.current, handleCredential)
        window.setTimeout(() => {
          const btn =
            gsiBtnRef.current?.querySelector<HTMLElement>('div[role="button"]')
          if (btn) {
            btn.click()
          } else {
            onStartGoogleLogin()
          }
        }, 80)
      })
      .catch((e: unknown) => {
        setError(
          e instanceof Error
            ? e.message
            : 'Google-Anmeldung konnte nicht geladen werden',
        )
      })
  }

  const originHost = formatOriginHost(loginState?.origin)

  return (
    <>
      <div
        ref={gsiBtnRef}
        class="scene3d-office-gsi-hidden"
        aria-hidden="true"
      />

      <div
        ref={overlayRef}
        class={`scene3d-office-login ${collapsed ? 'is-collapsed' : ''}`}
        role="region"
        aria-label="Google-Anmeldung für Büro-Bildschirm"
      >
        {waiting &&
          (collapsed ? (
            <button
              type="button"
              class="scene3d-pill scene3d-office-login-reopen"
              onClick={() => setCollapsed(false)}
            >
              <GoogleLogoSvg />
              <span>Büro · Mit Google anmelden</span>
            </button>
          ) : (
            <div class="scene3d-office-login-card">
              <div class="scene3d-office-login-head">
                <div class="scene3d-office-login-title-wrap">
                  <span class="scene3d-office-login-dot" aria-hidden="true" />
                  <div>
                    <div class="scene3d-office-login-title">
                      Büro · Artikelverwaltung
                    </div>
                    <div class="scene3d-office-login-sub">{originHost}</div>
                  </div>
                </div>
                <button
                  type="button"
                  class="scene3d-office-login-close"
                  onClick={() => setCollapsed(true)}
                  aria-label="Anmelde-Overlay minimieren"
                  title="Minimieren"
                >
                  ✕
                </button>
              </div>

              <p class="scene3d-office-login-desc">
                Melde dich an, um die weiteren Kassen-Bildschirme freizuschalten.
              </p>

              <button
                type="button"
                class="scene3d-google-btn"
                disabled={submitting}
                onClick={handleGoogleClick}
              >
                <GoogleLogoSvg />
                <span>
                  {submitting
                    ? 'Anmeldung wird übertragen …'
                    : 'Mit Google anmelden'}
                </span>
              </button>

              {error && (
                <p class="scene3d-office-login-msg is-error" role="alert">
                  {error}
                </p>
              )}

              {fedcmBlocked && (
                <div class="scene3d-office-login-msg is-warning">
                  <span>
                    Browser blockiert Drittanbieter-Anmeldung (FedCM). Erlaube sie
                    links neben der Adressleiste oder melde dich direkt im
                    Büro-Fenster an.
                  </span>
                  <button
                    type="button"
                    class="scene3d-office-login-fallback"
                    onClick={() => onStartGoogleLogin()}
                  >
                    Im Büro-Fenster anmelden
                  </button>
                </div>
              )}
            </div>
          ))}
      </div>

      <button
        ref={hintRef}
        type="button"
        class="scene3d-pill scene3d-office-login-hint"
        onClick={onFocusOffice}
      >
        {waiting && (
          <>
            <GoogleLogoSvg />
            <span>Büro · Mit Google anmelden →</span>
          </>
        )}
      </button>
    </>
  )
}
