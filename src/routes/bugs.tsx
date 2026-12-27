import { useEffect, useRef, useState } from 'preact/hooks'
import * as api from '../api'
import type { ApiUser, BugComponent, BugReport, BugSeverity, BugStatus } from '../api'
import { renderPosSmallCaps } from '../components/PosText'
import { Link } from '../components/Router'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { clearUserAction, initAndRenderGsiButton, loadGsi, markUserActionStart } from '../gsi'
import '../account.css'
import '../bugs.css'

const COMPONENT_OPTIONS: Array<{ value: BugComponent; label: string }> = [
  { value: 'pos-android', label: 'Android POS App' },
  { value: 'pos-web', label: 'Web POS (Browser)' },
  { value: 'backoffice', label: 'Artikelverwaltung' },
  { value: 'server', label: 'On-Premises Server' },
  { value: 'hardware', label: 'Hardware (Drucker / TSE / SumUp)' },
  { value: 'website', label: 'Website / 3D Showroom' },
  { value: 'general', label: 'Allgemein' },
]

const SEVERITY_OPTIONS: Array<{ value: BugSeverity; label: string }> = [
  { value: 'low', label: 'Niedrig' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'Hoch' },
  { value: 'critical', label: 'Kritisch' },
]

const STATUS_META: Record<BugStatus, { label: string; step: number }> = {
  open: { label: 'Offen', step: 1 },
  in_progress: { label: 'In Bearbeitung', step: 2 },
  resolved: { label: 'Gelöst', step: 3 },
  closed: { label: 'Geschlossen', step: 3 },
  wontfix: { label: 'Nicht geplant', step: 3 },
}

const ALL_STATUSES: BugStatus[] = ['open', 'in_progress', 'resolved', 'closed', 'wontfix']

const COMPONENT_LABEL: Record<string, string> = Object.fromEntries(
  COMPONENT_OPTIONS.map((o) => [o.value, o.label]),
)
const SEVERITY_LABEL: Record<string, string> = Object.fromEntries(
  SEVERITY_OPTIONS.map((o) => [o.value, o.label]),
)

function fmtDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function BugsRoute() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<ApiUser | null>(null)
  const [clientId, setClientId] = useState<string>()
  const [isAdmin, setIsAdmin] = useState(false)
  const [scope, setScope] = useState<'all' | 'mine'>('all')
  const [bugs, setBugs] = useState<BugReport[]>([])
  const [filterStatus, setFilterStatus] = useState<'all' | BugStatus>('all')

  // Form state (supports optional ?component=...&from=<docId> prefill from /docs)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState(() => {
    if (typeof window === 'undefined') return ''
    const fromDoc = new URLSearchParams(window.location.search).get('from')?.trim()
    return fromDoc && /^[a-z0-9-]+$/i.test(fromDoc) ? `Dokumentationsseite: /docs/${fromDoc}\n\n` : ''
  })
  const [component, setComponent] = useState<BugComponent>(() => {
    if (typeof window === 'undefined') return 'pos-android'
    const param = new URLSearchParams(window.location.search).get('component') as BugComponent | null
    if (param && COMPONENT_OPTIONS.some((o) => o.value === param)) {
      return param
    }
    return 'pos-android'
  })
  const [severity, setSeverity] = useState<BugSeverity>('normal')
  const [appVersion, setAppVersion] = useState('')

  // Admin inline edit drafts keyed by bug ID
  const [adminDrafts, setAdminDrafts] = useState<
    Record<number, { status: BugStatus; adminNote: string }>
  >({})

  const [busy, setBusy] = useState(false)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [fedcmBlocked, setFedcmBlocked] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    try {
      return localStorage.getItem('quixpos_terms_accepted') === 'true'
    } catch {
      return false
    }
  })

  const btnRef = useRef<HTMLDivElement>(null)

  const loadBugs = async (requestedScope?: 'all' | 'mine') => {
    const res = await api.listBugReports(requestedScope)
    setBugs(res.bugs)
    setIsAdmin(res.isAdmin)
    if (res.isAdmin) {
      const drafts: Record<number, { status: BugStatus; adminNote: string }> = {}
      for (const b of res.bugs) {
        drafts[b.id] = { status: b.status, adminNote: b.adminNote ?? '' }
      }
      setAdminDrafts(drafts)
    }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const me = await api.getMe()
        if (cancelled) return
        setClientId(me.googleClientId)
        setUser(me.user)
        if (me.user) {
          await loadBugs('all')
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Konnte Sitzung nicht laden')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleLoginCredential = async (cred: string) => {
    clearUserAction()
    setBusy(true)
    setError('')
    setFedcmBlocked(false)
    try {
      const { user: u } = await api.login(cred)
      setUser(u)
      await loadBugs('all')
    } catch (e: any) {
      setError(e?.message || 'Anmeldung fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (loading || user || !clientId || !acceptedTerms || !btnRef.current) return
    let cancelled = false
    setFedcmBlocked(false)
    loadGsi()
      .then(() => {
        if (cancelled || !btnRef.current) return
        initAndRenderGsiButton(clientId, btnRef.current, handleLoginCredential)
      })
      .catch((e: any) => {
        if (!cancelled) setError(e?.message || 'Google Sign-In nicht verfügbar')
      })
    return () => {
      cancelled = true
    }
  }, [loading, user, clientId, acceptedTerms])

  const onToggleTerms = (checked: boolean) => {
    setAcceptedTerms(checked)
    setFedcmBlocked(false)
    try {
      if (checked) {
        localStorage.setItem('quixpos_terms_accepted', 'true')
        setError('')
      } else {
        localStorage.removeItem('quixpos_terms_accepted')
      }
    } catch {
      /* ignore */
    }
  }

  const onGoogleBtnClick = () => {
    if (!acceptedTerms) {
      setError('Bitte akzeptiere zuerst die Nutzungsbedingungen und die Datenschutzerklärung.')
      return
    }
    if (busy) return
    setError('')
    setFedcmBlocked(false)
    markUserActionStart(() => setFedcmBlocked(true))
    const roleBtn = btnRef.current?.querySelector<HTMLElement>('div[role="button"]')
    if (roleBtn) {
      roleBtn.click()
    } else if (clientId && btnRef.current) {
      loadGsi()
        .then(() => {
          if (clientId && btnRef.current) {
            initAndRenderGsiButton(clientId, btnRef.current, handleLoginCredential)
            setTimeout(() => {
              const btn = btnRef.current?.querySelector<HTMLElement>('div[role="button"]')
              if (btn) btn.click()
            }, 80)
          }
        })
        .catch((e: any) => setError(e?.message || 'Google Sign-In nicht verfügbar'))
    } else {
      clearUserAction()
      setError('Google Sign-In wird noch geladen. Bitte versuche es gleich erneut.')
    }
  }

  const onLogout = async () => {
    setBusy(true)
    setError('')
    setInfo('')
    try {
      await api.logout()
      setUser(null)
      setBugs([])
      setIsAdmin(false)
    } catch (e: any) {
      setError(e?.message || 'Abmeldung fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  const onSubmitBug = async (e: Event) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setInfo('')
    try {
      const res = await api.createBugReport({
        title: title.trim(),
        description: description.trim(),
        component,
        severity,
        appVersion: appVersion.trim() || undefined,
      })
      setBugs((prev) => [res.bug, ...prev])
      if (isAdmin) {
        setAdminDrafts((prev) => ({
          ...prev,
          [res.bug.id]: { status: res.bug.status, adminNote: res.bug.adminNote ?? '' },
        }))
      }
      setTitle('')
      setDescription('')
      setAppVersion('')
      setSeverity('normal')
      setFilterStatus('all')
      setInfo(`Bug-Report #${res.bug.id} wurde erfolgreich übermittelt.`)
    } catch (err: any) {
      setError(err?.message || 'Bug-Report konnte nicht gespeichert werden')
    } finally {
      setBusy(false)
    }
  }

  const onSwitchScope = async (nextScope: 'all' | 'mine') => {
    setScope(nextScope)
    setError('')
    try {
      await loadBugs(nextScope)
    } catch (err: any) {
      setError(err?.message || 'Bug-Reports konnten nicht geladen werden')
    }
  }

  const onRefresh = async () => {
    setBusy(true)
    setError('')
    try {
      await loadBugs(isAdmin ? scope : undefined)
    } catch (err: any) {
      setError(err?.message || 'Aktualisierung fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  const onOwnerToggleStatus = async (bug: BugReport, nextStatus: 'open' | 'closed') => {
    setSavingId(bug.id)
    setError('')
    setInfo('')
    try {
      const { bug: updated } = await api.updateBugReport(bug.id, { status: nextStatus })
      setBugs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setInfo(
        nextStatus === 'closed'
          ? `Bug-Report #${updated.id} wurde geschlossen.`
          : `Bug-Report #${updated.id} wurde wieder geöffnet.`,
      )
    } catch (err: any) {
      setError(err?.message || 'Status konnte nicht aktualisiert werden')
    } finally {
      setSavingId(null)
    }
  }

  const onAdminSave = async (bug: BugReport) => {
    const draft = adminDrafts[bug.id]
    if (!draft) return
    setSavingId(bug.id)
    setError('')
    setInfo('')
    try {
      const { bug: updated } = await api.updateBugReport(bug.id, {
        status: draft.status,
        adminNote: draft.adminNote,
      })
      setBugs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
      setAdminDrafts((prev) => ({
        ...prev,
        [updated.id]: { status: updated.status, adminNote: updated.adminNote ?? '' },
      }))
      setInfo(`Bug-Report #${updated.id} wurde aktualisiert.`)
    } catch (err: any) {
      setError(err?.message || 'Änderung konnte nicht gespeichert werden')
    } finally {
      setSavingId(null)
    }
  }

  const counts = bugs.reduce<Record<string, number>>(
    (acc, b) => {
      acc.all += 1
      acc[b.status] = (acc[b.status] || 0) + 1
      return acc
    },
    { all: 0 },
  )

  const visibleBugs =
    filterStatus === 'all' ? bugs : bugs.filter((b) => b.status === filterStatus)

  return (
    <div class="bugs-page">
      <div class="atmosphere" aria-hidden="true" />

      <SiteHeader
        actions={
          user && (
            <span class="account-user">
              {user.picture && (
                <img
                  src={api.pictureSrc(user.picture)}
                  alt={user.email}
                  title={user.email}
                  width="32"
                  height="32"
                />
              )}
              <button class="acc-btn secondary" onClick={onLogout} disabled={busy}>
                Abmelden
              </button>
            </span>
          )
        }
      />

      <main class="bugs-main">
        <div class="bugs-intro">
          <p class="bugs-kicker">Feedback &amp; Fehlertracking</p>
          <h1>Bug melden</h1>
          <p class="bugs-lede">
            Melde Fehler direkt an die Entwicklung und verfolge jederzeit den aktuellen
            Bearbeitungsstatus deiner Meldungen.
          </p>
        </div>

        {error && (
          <p class="acc-msg error" role="alert">
            {error}
          </p>
        )}
        {info && <p class="acc-msg ok">{info}</p>}

        {loading ? (
          <p class="hint">Lade …</p>
        ) : !user ? (
          <section class="acc-card bugs-auth-card">
            <h2>Anmelden</h2>
            <p>
              Melde dich mit deinem Google-Konto an, um einen Bug zu melden und den Status
              deiner Meldungen zu verfolgen.
            </p>
            <div style={{ margin: '1.25rem 0 1rem' }}>
              <button
                type="button"
                class="acc-btn-google"
                disabled={!acceptedTerms || busy}
                onClick={onGoogleBtnClick}
              >
                <svg class="acc-google-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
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
                <span>Mit Google anmelden</span>
              </button>
              <div ref={btnRef} class="acc-google-hidden" aria-hidden="true" />
            </div>
            <label class="acc-terms-label">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => onToggleTerms((e.target as HTMLInputElement).checked)}
              />
              <span>
                Ich akzeptiere die{' '}
                <Link href="/terms" target="_blank">
                  Nutzungsbedingungen
                </Link>{' '}
                und die{' '}
                <Link href="/privacypolicy" target="_blank">
                  Datenschutzerklärung
                </Link>
                .
              </span>
            </label>
            {fedcmBlocked && (
              <div class="acc-msg warning" style={{ marginTop: '1rem', fontSize: '0.9rem' }}>
                <strong>Hinweis zur Google-Anmeldung:</strong>
                <p style={{ margin: '0.35rem 0 0' }}>
                  Die Anmeldung wurde vom Browser blockiert (Drittanbieter-Anmeldung / FedCM
                  deaktiviert). Du kannst sie links neben der Adressleiste in den
                  Website-Einstellungen erlauben.
                </p>
              </div>
            )}
          </section>
        ) : (
          <div class="bugs-layout">
            <section class="acc-card bugs-form-card" aria-labelledby="bug-form-heading">
              <h2 id="bug-form-heading">Neuen Bug melden</h2>
              <form class="bugs-form" onSubmit={onSubmitBug}>
                <div class="bugs-field">
                  <label for="bug-title">Kurztitel *</label>
                  <input
                    id="bug-title"
                    type="text"
                    required
                    minLength={3}
                    maxLength={200}
                    value={title}
                    onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
                    placeholder="z. B. Bondrucker schneidet Beleg nicht ab"
                    disabled={busy}
                  />
                </div>

                <div class="bugs-form-row">
                  <div class="bugs-field">
                    <label for="bug-component">Bereich</label>
                    <select
                      id="bug-component"
                      value={component}
                      onChange={(e) =>
                        setComponent((e.target as HTMLSelectElement).value as BugComponent)
                      }
                      disabled={busy}
                    >
                      {COMPONENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div class="bugs-field">
                    <label for="bug-severity">Priorität</label>
                    <select
                      id="bug-severity"
                      value={severity}
                      onChange={(e) =>
                        setSeverity((e.target as HTMLSelectElement).value as BugSeverity)
                      }
                      disabled={busy}
                    >
                      {SEVERITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div class="bugs-field">
                    <label for="bug-version">
                      Version / Gerät <span class="acc-optional">(optional)</span>
                    </label>
                    <input
                      id="bug-version"
                      type="text"
                      maxLength={100}
                      value={appVersion}
                      onInput={(e) => setAppVersion((e.target as HTMLInputElement).value)}
                      placeholder="z. B. v0.1.0, Android 14"
                      disabled={busy}
                    />
                  </div>
                </div>

                <div class="bugs-field">
                  <label for="bug-desc">Beschreibung *</label>
                  <textarea
                    id="bug-desc"
                    required
                    minLength={5}
                    maxLength={5000}
                    rows={5}
                    value={description}
                    onInput={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
                    placeholder="Was ist passiert? Welche Schritte führen zu dem Problem?"
                    disabled={busy}
                  />
                </div>

                <div class="bugs-form-actions">
                  <button
                    type="submit"
                    class="acc-btn"
                    disabled={busy || title.trim().length < 3 || description.trim().length < 5}
                  >
                    {busy ? 'Sende …' : 'Bug melden'}
                  </button>
                  <span class="hint">
                    Angemeldet als <strong>{user.email}</strong>
                  </span>
                </div>
              </form>
            </section>

            <section class="bugs-list-section" aria-labelledby="bug-list-heading">
              <div class="bugs-list-header">
                <div class="bugs-list-title-row">
                  <h2 id="bug-list-heading">
                    {isAdmin && scope === 'all' ? 'Alle Bug-Reports' : 'Meine Bug-Reports'}
                  </h2>
                  <span class="bugs-count-badge">{counts.all}</span>
                </div>

                <div class="bugs-list-toolbar">
                  {isAdmin && (
                    <div class="bugs-scope-switch" role="group" aria-label="Ansicht">
                      <button
                        type="button"
                        class={`bugs-chip${scope === 'all' ? ' is-active' : ''}`}
                        onClick={() => onSwitchScope('all')}
                      >
                        Alle
                      </button>
                      <button
                        type="button"
                        class={`bugs-chip${scope === 'mine' ? ' is-active' : ''}`}
                        onClick={() => onSwitchScope('mine')}
                      >
                        Meine
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    class="acc-btn secondary bugs-refresh-btn"
                    onClick={onRefresh}
                    disabled={busy}
                  >
                    Aktualisieren
                  </button>
                </div>
              </div>

              <div class="bugs-filters" role="tablist" aria-label="Status filtern">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterStatus === 'all'}
                  class={`bugs-chip${filterStatus === 'all' ? ' is-active' : ''}`}
                  onClick={() => setFilterStatus('all')}
                >
                  Alle ({counts.all})
                </button>
                {ALL_STATUSES.map((st) => {
                  const c = counts[st] || 0
                  if (c === 0 && filterStatus !== st) return null
                  return (
                    <button
                      key={st}
                      type="button"
                      role="tab"
                      aria-selected={filterStatus === st}
                      class={`bugs-chip${filterStatus === st ? ' is-active' : ''}`}
                      onClick={() => setFilterStatus(st)}
                    >
                      {STATUS_META[st].label} ({c})
                    </button>
                  )
                })}
              </div>

              {visibleBugs.length === 0 ? (
                <div class="acc-card bugs-empty">
                  <p>
                    {bugs.length === 0
                      ? 'Du hast noch keine Bugs gemeldet. Über das Formular oben kannst du jederzeit ein Problem erfassen.'
                      : 'Keine Bug-Reports mit diesem Status vorhanden.'}
                  </p>
                </div>
              ) : (
                <ul class="bugs-list">
                  {visibleBugs.map((bug) => {
                    const meta = STATUS_META[bug.status] ?? STATUS_META.open
                    const draft = adminDrafts[bug.id] ?? {
                      status: bug.status,
                      adminNote: bug.adminNote ?? '',
                    }
                    const isSaving = savingId === bug.id

                    return (
                      <li key={bug.id} class="acc-card bug-item">
                        <div class="bug-item-top">
                          <div class="bug-item-heading">
                            <span class="bug-id">#{bug.id}</span>
                            <h3 class="bug-title">{bug.title}</h3>
                          </div>
                          <span class={`bug-status bug-status-${bug.status}`}>
                            {meta.label}
                          </span>
                        </div>

                        <div class="bug-progress" aria-hidden="true">
                          <span class={`bug-step${meta.step >= 1 ? ' is-done' : ''}`}>
                            Gemeldet
                          </span>
                          <span class="bug-step-line" />
                          <span class={`bug-step${meta.step >= 2 ? ' is-done' : ''}`}>
                            In Bearbeitung
                          </span>
                          <span class="bug-step-line" />
                          <span class={`bug-step${meta.step >= 3 ? ' is-done' : ''}`}>
                            {bug.status === 'wontfix'
                              ? 'Nicht geplant'
                              : bug.status === 'closed'
                                ? 'Geschlossen'
                                : 'Gelöst'}
                          </span>
                        </div>

                        <div class="bug-meta">
                          <span class="bug-tag">
                            {renderPosSmallCaps(COMPONENT_LABEL[bug.component] || bug.component)}
                          </span>
                          <span class={`bug-tag bug-sev-${bug.severity}`}>
                            Priorität: {SEVERITY_LABEL[bug.severity] || bug.severity}
                          </span>
                          {bug.appVersion && (
                            <span class="bug-tag bug-tag-mono">{bug.appVersion}</span>
                          )}
                          {isAdmin && bug.userEmail && (
                            <span class="bug-tag bug-tag-mono">{bug.userEmail}</span>
                          )}
                          <span class="bug-date">
                            Gemeldet: {fmtDateTime(bug.createdAt)}
                            {bug.updatedAt && bug.updatedAt !== bug.createdAt
                              ? ` · Aktualisiert: ${fmtDateTime(bug.updatedAt)}`
                              : ''}
                          </span>
                        </div>

                        <p class="bug-desc">{bug.description}</p>

                        {bug.adminNote && !isAdmin && (
                          <div class="bug-admin-note">
                            <strong>Rückmeldung:</strong>
                            <p>{bug.adminNote}</p>
                          </div>
                        )}

                        {isAdmin ? (
                          <div class="bug-admin-panel">
                            <div class="bug-admin-row">
                              <select
                                aria-label={`Status für Bug #${bug.id}`}
                                value={draft.status}
                                onChange={(e) =>
                                  setAdminDrafts((prev) => ({
                                    ...prev,
                                    [bug.id]: {
                                      ...draft,
                                      status: (e.target as HTMLSelectElement).value as BugStatus,
                                    },
                                  }))
                                }
                                disabled={isSaving}
                              >
                                {ALL_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {STATUS_META[st].label}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                aria-label={`Hinweis für Bug #${bug.id}`}
                                placeholder="Rückmeldung / Fix-Version (für Nutzer sichtbar)"
                                value={draft.adminNote}
                                onInput={(e) =>
                                  setAdminDrafts((prev) => ({
                                    ...prev,
                                    [bug.id]: {
                                      ...draft,
                                      adminNote: (e.target as HTMLInputElement).value,
                                    },
                                  }))
                                }
                                disabled={isSaving}
                              />
                              <button
                                type="button"
                                class="acc-btn"
                                onClick={() => onAdminSave(bug)}
                                disabled={isSaving}
                              >
                                {isSaving ? '…' : 'Speichern'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div class="bug-owner-actions">
                            {bug.status === 'open' || bug.status === 'in_progress' ? (
                              <button
                                type="button"
                                class="acc-btn secondary bug-action-btn"
                                onClick={() => onOwnerToggleStatus(bug, 'closed')}
                                disabled={isSaving}
                              >
                                Als erledigt schließen
                              </button>
                            ) : (
                              <button
                                type="button"
                                class="acc-btn secondary bug-action-btn"
                                onClick={() => onOwnerToggleStatus(bug, 'open')}
                                disabled={isSaving}
                              >
                                Wieder öffnen
                              </button>
                            )}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

export default BugsRoute
