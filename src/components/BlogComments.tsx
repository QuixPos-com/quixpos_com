import { useEffect, useRef, useState } from 'preact/hooks'
import * as api from '../api'
import type { ApiUser, BlogComment, BlogCommentModerationStatus } from '../api'
import { clearUserAction, initAndRenderGsiButton, loadGsi, markUserActionStart } from '../gsi'
import { ConfirmDialog } from './ConfirmDialog'
import { Link } from './Router'

export interface BlogCommentsProps {
  slug: string
  user: ApiUser | null
  clientId?: string
  isAdmin: boolean
  onUserLoggedIn: (user: ApiUser) => void
}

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

function defaultAuthorNameFromEmail(email?: string): string {
  if (!email) return ''
  return email
    .split('@')[0]
    .replace(/[^a-zA-Z0-9äöüÄÖÜß._ -]/g, '')
    .trim()
    .slice(0, 40)
}

function statusBadgeLabel(status: BlogCommentModerationStatus): string {
  if (status === 'approved') return 'Freigegeben'
  if (status === 'pending_review') return 'In Prüfung'
  return 'Abgelehnt'
}

export function BlogComments({
  slug,
  user,
  clientId,
  isAdmin,
  onUserLoggedIn,
}: BlogCommentsProps) {
  const [comments, setComments] = useState<BlogComment[]>([])
  const [loading, setLoading] = useState(true)
  const [includeModerated, setIncludeModerated] = useState(false)
  const [content, setContent] = useState('')
  const [authorName, setAuthorName] = useState(() => {
    if (typeof window === 'undefined') return ''
    try {
      return localStorage.getItem('quixpos_blog_author_name') || ''
    } catch {
      return ''
    }
  })
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [pendingDelete, setPendingDelete] = useState<BlogComment | null>(null)

  // Inline Google Sign-In state for logged-out readers who want to comment
  const [authBusy, setAuthBusy] = useState(false)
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

  useEffect(() => {
    if (user && !authorName) {
      setAuthorName(defaultAuthorNameFromEmail(user.email))
    }
  }, [user])

  const loadComments = async (showModerated = includeModerated) => {
    setLoading(true)
    try {
      const res = await api.listBlogComments(slug, isAdmin && showModerated)
      setComments(res.comments)
    } catch (e: any) {
      setError(e?.message || 'Kommentare konnten nicht geladen werden')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadComments(includeModerated)
  }, [slug, isAdmin, includeModerated, user?.id])

  const handleLoginCredential = async (cred: string) => {
    clearUserAction()
    setAuthBusy(true)
    setError('')
    setFedcmBlocked(false)
    try {
      const { user: loggedIn } = await api.login(cred)
      onUserLoggedIn(loggedIn)
    } catch (e: any) {
      setError(e?.message || 'Anmeldung fehlgeschlagen')
    } finally {
      setAuthBusy(false)
    }
  }

  useEffect(() => {
    if (user || !clientId || !acceptedTerms || !btnRef.current) return
    let cancelled = false
    setFedcmBlocked(false)
    loadGsi()
      .then(() => {
        if (cancelled || !btnRef.current) return
        initAndRenderGsiButton(clientId, btnRef.current, handleLoginCredential)
      })
      .catch(() => {
        /* fallback message shown on click */
      })
    return () => {
      cancelled = true
    }
  }, [user, clientId, acceptedTerms])

  const onToggleTerms = (checked: boolean) => {
    setAcceptedTerms(checked)
    setFedcmBlocked(false)
    try {
      if (checked) localStorage.setItem('quixpos_terms_accepted', 'true')
      else localStorage.removeItem('quixpos_terms_accepted')
    } catch {
      /* ignore */
    }
  }

  const onGoogleBtnClick = () => {
    if (!acceptedTerms) {
      setError('Bitte akzeptiere zuerst die Nutzungsbedingungen und die Datenschutzerklärung.')
      return
    }
    if (authBusy) return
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
              btnRef.current?.querySelector<HTMLElement>('div[role="button"]')?.click()
            }, 80)
          }
        })
        .catch((e: any) => setError(e?.message || 'Google Sign-In nicht verfügbar'))
    } else {
      clearUserAction()
      setError('Google Sign-In wird noch geladen. Bitte versuche es gleich erneut.')
    }
  }

  const onSubmit = async (e: Event) => {
    e.preventDefault()
    if (submitting) return
    const trimmed = content.trim()
    if (trimmed.length < 2) return

    setSubmitting(true)
    setError('')
    setInfo('')
    try {
      const cleanName = authorName.trim()
      if (cleanName) {
        try {
          localStorage.setItem('quixpos_blog_author_name', cleanName)
        } catch {
          /* ignore */
        }
      }
      const res = await api.createBlogComment(slug, {
        content: trimmed,
        authorName: cleanName || undefined,
      })

      if (res.ok && res.comment) {
        setComments((prev) => [...prev, res.comment!])
        setContent('')
        setInfo(
          res.pendingReview
            ? res.message ||
                'Dein Kommentar wurde gespeichert und wird vor der Veröffentlichung kurz geprüft.'
            : 'Dein Kommentar wurde veröffentlicht.',
        )
      } else {
        setError(res.error || 'Kommentar konnte nicht veröffentlicht werden.')
      }
    } catch (err: any) {
      setError(err?.message || 'Kommentar konnte nicht gesendet werden.')
    } finally {
      setSubmitting(false)
    }
  }

  const onModerate = async (comment: BlogComment, nextStatus: BlogCommentModerationStatus) => {
    setBusyId(comment.id)
    setError('')
    setInfo('')
    try {
      const { comment: updated } = await api.moderateBlogComment(comment.id, nextStatus)
      setComments((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
      setInfo(`Kommentar #${updated.id}: ${statusBadgeLabel(updated.moderationStatus)}.`)
    } catch (err: any) {
      setError(err?.message || 'Status konnte nicht aktualisiert werden')
    } finally {
      setBusyId(null)
    }
  }

  const onConfirmDelete = async () => {
    if (!pendingDelete) return
    const target = pendingDelete
    setPendingDelete(null)
    setBusyId(target.id)
    setError('')
    setInfo('')
    try {
      await api.deleteBlogComment(target.id)
      setComments((prev) => prev.filter((c) => c.id !== target.id))
      setInfo('Kommentar wurde gelöscht.')
    } catch (err: any) {
      setError(err?.message || 'Kommentar konnte nicht gelöscht werden')
    } finally {
      setBusyId(null)
    }
  }

  const approvedCount = comments.filter((c) => c.moderationStatus === 'approved').length

  return (
    <section class="blog-comments" aria-labelledby="blog-comments-heading">
      <div class="blog-comments-header">
        <div class="blog-comments-title-row">
          <h2 id="blog-comments-heading">Kommentare</h2>
          <span class="blog-count-badge">{approvedCount}</span>
        </div>

        {isAdmin && (
          <label class="blog-mod-toggle">
            <input
              type="checkbox"
              checked={includeModerated}
              onChange={(e) => setIncludeModerated((e.target as HTMLInputElement).checked)}
            />
            <span>Alle inkl. abgelehnte &amp; ausstehende</span>
          </label>
        )}
      </div>

      {error && (
        <p class="acc-msg error" role="alert">
          {error}
        </p>
      )}
      {info && (
        <p class="acc-msg ok" role="status">
          {info}
        </p>
      )}

      {user ? (
        <form class="acc-card blog-comment-form" onSubmit={onSubmit}>
          <div class="blog-comment-form-top">
            <div class="blog-field">
              <label for="blog-comment-author">
                Anzeigename <span class="acc-optional">(öffentlich sichtbar)</span>
              </label>
              <input
                id="blog-comment-author"
                type="text"
                minLength={2}
                maxLength={80}
                value={authorName}
                onInput={(e) => setAuthorName((e.target as HTMLInputElement).value)}
                placeholder="Dein Name oder Kürzel"
                disabled={submitting}
              />
            </div>
          </div>

          <div class="blog-field">
            <label for="blog-comment-content">Kommentar *</label>
            <textarea
              id="blog-comment-content"
              class="blog-autogrow"
              required
              minLength={2}
              maxLength={2000}
              rows={3}
              value={content}
              onInput={(e) => setContent((e.target as HTMLTextAreaElement).value)}
              placeholder="Schreibe einen sachlichen Kommentar oder stelle eine Frage zum Beitrag …"
              disabled={submitting}
            />
            <div class="blog-comment-form-meta">
              <span class="hint">
                {isAdmin
                  ? 'Als Admin wird dein Kommentar direkt veröffentlicht.'
                  : 'Kommentare werden vor der Veröffentlichung automatisch auf unsere Richtlinien geprüft.'}
              </span>
              <span class="blog-char-count">{content.length} / 2000</span>
            </div>
          </div>

          <div class="blog-comment-form-actions">
            <button
              type="submit"
              class="acc-btn"
              disabled={submitting || content.trim().length < 2}
            >
              {submitting
                ? isAdmin
                  ? 'Speichere …'
                  : 'Prüfe Kommentar …'
                : 'Kommentar absenden'}
            </button>
            <span class="hint">
              Angemeldet als <strong>{user.email}</strong>
            </span>
          </div>
        </form>
      ) : (
        <div class="acc-card blog-comment-login">
          <h3>Mitdiskutieren</h3>
          <p>Melde dich mit deinem Google-Konto an, um einen Kommentar zu schreiben.</p>
          <div style={{ margin: '1rem 0 0.85rem' }}>
            <button
              type="button"
              class="acc-btn-google"
              disabled={!acceptedTerms || authBusy}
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
            <p class="acc-msg warning" style={{ marginTop: '0.75rem', fontSize: '0.9rem' }}>
              Google-Anmeldung wurde vom Browser blockiert (Drittanbieter-Anmeldung / FedCM).
              Erlaube sie links neben der Adressleiste in den Website-Einstellungen.
            </p>
          )}
        </div>
      )}

      {loading ? (
        <p class="hint">Lade Kommentare …</p>
      ) : comments.length === 0 ? (
        <div class="acc-card blog-comments-empty">
          <p>Noch keine Kommentare vorhanden. Schreib den ersten Kommentar!</p>
        </div>
      ) : (
        <ul class="blog-comment-list">
          {comments.map((c) => {
            const isBusy = busyId === c.id
            const initial = (c.authorName || '?').slice(0, 1).toUpperCase()
            return (
              <li
                key={c.id}
                class={`acc-card blog-comment-item is-${c.moderationStatus}`}
              >
                <div class="blog-comment-head">
                  <div class="blog-comment-author">
                    {c.authorAvatarUrl ? (
                      <img
                        class="blog-comment-avatar"
                        src={c.authorAvatarUrl}
                        alt=""
                        width="32"
                        height="32"
                        loading="lazy"
                      />
                    ) : (
                      <span class="blog-comment-avatar blog-comment-avatar-fallback" aria-hidden="true">
                        {initial}
                      </span>
                    )}
                    <div class="blog-comment-author-meta">
                      <span class="blog-comment-name">
                        <strong>{c.authorName}</strong>
                        {c.isAdminAuthor && <span class="blog-badge-admin">Admin</span>}
                        {c.moderationStatus !== 'approved' && (
                          <span class={`blog-status-pill is-${c.moderationStatus}`}>
                            {statusBadgeLabel(c.moderationStatus)}
                          </span>
                        )}
                      </span>
                      <time class="blog-comment-date" dateTime={c.createdAt}>
                        {fmtDateTime(c.createdAt)}
                      </time>
                    </div>
                  </div>

                  {(c.isOwner || isAdmin) && (
                    <button
                      type="button"
                      class="blog-link-btn is-danger"
                      onClick={() => setPendingDelete(c)}
                      disabled={isBusy}
                    >
                      Löschen
                    </button>
                  )}
                </div>

                <p class="blog-comment-body">{c.content}</p>

                {isAdmin && (
                  <div class="blog-comment-admin-bar">
                    <div class="blog-comment-admin-meta">
                      {c.userEmail && <span class="blog-meta-chip">{c.userEmail}</span>}
                      {c.moderationScore != null && (
                        <span
                          class={`blog-meta-chip ${c.moderationScore >= 6 ? 'is-score-ok' : 'is-score-low'}`}
                        >
                          Score: {c.moderationScore.toFixed(2)} / 10
                          {c.moderationConfidence != null
                            ? ` (${Math.round(c.moderationConfidence * 100)}%)`
                            : ''}
                        </span>
                      )}
                      {c.moderationModel && <span class="blog-meta-chip">{c.moderationModel}</span>}
                    </div>
                    <div class="blog-comment-admin-actions">
                      {c.moderationStatus !== 'approved' && (
                        <button
                          type="button"
                          class="acc-btn blog-mini-btn"
                          onClick={() => void onModerate(c, 'approved')}
                          disabled={isBusy}
                        >
                          Freigeben
                        </button>
                      )}
                      {c.moderationStatus !== 'rejected' && (
                        <button
                          type="button"
                          class="acc-btn secondary blog-mini-btn"
                          onClick={() => void onModerate(c, 'rejected')}
                          disabled={isBusy}
                        >
                          Ablehnen
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Kommentar löschen?"
        message="Möchtest du diesen Kommentar wirklich dauerhaft entfernen?"
        confirmLabel="Löschen"
        cancelLabel="Abbrechen"
        danger
        onConfirm={() => void onConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  )
}
