import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import * as api from '../api'
import type { ApiUser, BlogPost, BlogPostSummary, BlogSeriesContext, BlogSeriesSummary } from '../api'
import {
  getSsgBlogPost,
  getSsgBlogPostSeries,
  getSsgBlogPosts,
  getSsgBlogSeriesList,
  getSsgBlogSeriesPage,
} from '../blogSsgData'
import { BlogComments } from '../components/BlogComments'
import { BlogEditor } from '../components/BlogEditor'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DocsLightbox, type LightboxItem } from '../components/DocsLightbox'
import { Pos, renderPosSmallCaps } from '../components/PosText'
import { Link, navigate } from '../components/Router'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { renderMarkdown } from '../docs/markdown-renderer'
import { clearUserAction, initAndRenderGsiButton, loadGsi, markUserActionStart } from '../gsi'
import type { RouteComponentProps } from './routeMap'
import { applyBlogPostMeta, applyBlogSeriesMeta, applyClientMeta } from '../seo'
import '../account.css'
import '../docs/docs.css'
import '../blog.css'

function fmtDate(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export function BlogRoute({ params, currentPath = '/blog' }: RouteComponentProps) {
  const cleanPath = currentPath.replace(/\/+$/, '') || '/blog'
  const isNewMode = cleanPath === '/blog/new'
  const isSeriesMode = cleanPath.startsWith('/blog/series/') && Boolean(params?.seriesSlug)
  const isEditMode = !isSeriesMode && cleanPath.endsWith('/edit') && Boolean(params?.slug)
  const activeSeriesSlug = isSeriesMode ? params?.seriesSlug || null : null
  const activeSlug = !isNewMode && !isSeriesMode ? params?.slug || null : null

  const newModeSeriesQuery = useMemo(() => {
    if (!isNewMode || typeof window === 'undefined') return null
    try {
      const val = new URLSearchParams(window.location.search).get('series')?.trim()
      return val || null
    } catch {
      return null
    }
  }, [isNewMode, currentPath])

  const [sessionLoaded, setSessionLoaded] = useState(false)
  const [user, setUser] = useState<ApiUser | null>(null)
  const [clientId, setClientId] = useState<string>()
  const [isAdmin, setIsAdmin] = useState(false)

  const initialSsgPosts = !activeSlug && !isNewMode && !isSeriesMode ? getSsgBlogPosts() : null
  const initialSsgSeriesList = getSsgBlogSeriesList()
  const initialSsgSeriesPage = activeSeriesSlug ? getSsgBlogSeriesPage(activeSeriesSlug) : null
  const initialSsgPost = activeSlug && !isEditMode ? getSsgBlogPost(activeSlug) : null
  const initialSsgPostSeries = activeSlug && !isEditMode ? getSsgBlogPostSeries(activeSlug) : null

  const [posts, setPosts] = useState<BlogPostSummary[]>(() => initialSsgPosts ?? [])
  const [seriesList, setSeriesList] = useState<BlogSeriesSummary[]>(() => initialSsgSeriesList)
  const [listLoading, setListLoading] = useState(
    () => !activeSlug && !isNewMode && !isSeriesMode && !initialSsgPosts,
  )
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all')

  const [seriesPosts, setSeriesPosts] = useState<BlogPostSummary[]>(
    () => initialSsgSeriesPage?.posts ?? [],
  )
  const [seriesTitle, setSeriesTitle] = useState<string>(
    () => initialSsgSeriesPage?.title ?? activeSeriesSlug ?? '',
  )
  const [seriesLoading, setSeriesLoading] = useState(
    () => Boolean(activeSeriesSlug) && !initialSsgSeriesPage,
  )
  const [seriesNotFound, setSeriesNotFound] = useState(false)

  const [post, setPost] = useState<BlogPost | null>(() => initialSsgPost)
  const [postSeries, setPostSeries] = useState<BlogSeriesContext | null>(() => initialSsgPostSeries)
  const [postLoading, setPostLoading] = useState(() => Boolean(activeSlug) && !initialSsgPost)
  const [notFound, setNotFound] = useState(false)

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  // Lightbox for blog article images
  const articleRef = useRef<HTMLDivElement>(null)
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([])
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  // Admin login box state (when visiting /blog/new or /blog/:slug/edit while logged out)
  const [fedcmBlocked, setFedcmBlocked] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    try {
      return localStorage.getItem('quixpos_terms_accepted') === 'true'
    } catch {
      return false
    }
  })
  const loginBtnRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const me = await api.getMe()
        if (cancelled) return
        setClientId(me.googleClientId)
        setUser(me.user)
        setIsAdmin(Boolean(me.user?.isAdmin))
      } catch {
        /* unauthenticated public visitor */
      } finally {
        if (!cancelled) setSessionLoaded(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // Load blog list & series catalog when on /blog or in editor (for series autocomplete)
  useEffect(() => {
    if (isSeriesMode || (!isNewMode && !isEditMode && activeSlug) || !sessionLoaded) return
    let cancelled = false
    const onIndex = !isNewMode && !isEditMode && !activeSlug
    if (onIndex && posts.length === 0) setListLoading(true)
    if (onIndex) setError('')
    api
      .listBlogPosts(isAdmin)
      .then((res) => {
        if (cancelled) return
        if (onIndex) setPosts(res.posts)
        if (Array.isArray(res.seriesList)) setSeriesList(res.seriesList)
        setIsAdmin(res.isAdmin)
      })
      .catch((e: any) => {
        if (!cancelled && onIndex) setError(e?.message || 'Blog-Beiträge konnten nicht geladen werden')
      })
      .finally(() => {
        if (!cancelled && onIndex) setListLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isNewMode, isEditMode, isSeriesMode, activeSlug, isAdmin, sessionLoaded])

  // Load series landing page when on /blog/series/:seriesSlug
  useEffect(() => {
    if (!activeSeriesSlug || !sessionLoaded) return
    let cancelled = false
    const ssgMatch = getSsgBlogSeriesPage(activeSeriesSlug)
    if (ssgMatch) {
      setSeriesPosts(ssgMatch.posts)
      setSeriesTitle(ssgMatch.title)
    } else {
      setSeriesLoading(true)
    }
    setSeriesNotFound(false)
    setError('')
    api
      .listBlogPosts(isAdmin, activeSeriesSlug)
      .then((res) => {
        if (cancelled) return
        setIsAdmin(res.isAdmin)
        if (Array.isArray(res.seriesList)) setSeriesList(res.seriesList)
        const matchedMeta = res.seriesList?.find(
          (s) => s.slug.toLowerCase() === activeSeriesSlug.toLowerCase(),
        )
        const resolvedTitle =
          res.posts[0]?.seriesTitle || matchedMeta?.title || activeSeriesSlug
        setSeriesPosts(res.posts)
        setSeriesTitle(resolvedTitle)
        if (res.posts.length === 0) {
          setSeriesNotFound(true)
        } else {
          applyBlogSeriesMeta({
            slug: activeSeriesSlug,
            title: resolvedTitle,
            posts: res.posts,
          })
        }
      })
      .catch((e: any) => {
        if (!cancelled) setError(e?.message || 'Serie konnte nicht geladen werden')
      })
      .finally(() => {
        if (!cancelled) setSeriesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeSeriesSlug, isAdmin, sessionLoaded])

  // Load single post when on /blog/:slug or /blog/:slug/edit
  useEffect(() => {
    if (!activeSlug || !sessionLoaded) return
    let cancelled = false
    const hasMatchingPost = Boolean(post && post.slug.toLowerCase() === activeSlug.toLowerCase())
    if (!hasMatchingPost) setPostLoading(true)
    setNotFound(false)
    setError('')
    api
      .getBlogPost(activeSlug)
      .then((res) => {
        if (cancelled) return
        setPost(res.post)
        setPostSeries(res.series ?? null)
        setIsAdmin(res.isAdmin)
        if (!isEditMode) {
          applyBlogPostMeta(res.post, res.series ?? null)
        }
      })
      .catch((e: any) => {
        if (cancelled) return
        if (e?.status === 404) {
          setPost(null)
          setPostSeries(null)
          setNotFound(true)
        } else {
          setError(e?.message || 'Blog-Beitrag konnte nicht geladen werden')
        }
      })
      .finally(() => {
        if (!cancelled) setPostLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeSlug, isEditMode, sessionLoaded, user?.id])

  // Reset meta on /blog index
  useEffect(() => {
    if (!activeSlug && !isNewMode && !isEditMode && !isSeriesMode) {
      applyClientMeta('/blog')
    }
  }, [activeSlug, isNewMode, isEditMode, isSeriesMode])

  const handleLoginCredential = async (cred: string) => {
    clearUserAction()
    setBusy(true)
    setError('')
    setFedcmBlocked(false)
    try {
      const { user: loggedIn } = await api.login(cred)
      setUser(loggedIn)
      setIsAdmin(Boolean(loggedIn.isAdmin))
    } catch (e: any) {
      setError(e?.message || 'Anmeldung fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!(isNewMode || isEditMode) || !sessionLoaded || user || !clientId || !acceptedTerms || !loginBtnRef.current) {
      return
    }
    let cancelled = false
    setFedcmBlocked(false)
    loadGsi()
      .then(() => {
        if (cancelled || !loginBtnRef.current) return
        initAndRenderGsiButton(clientId, loginBtnRef.current, handleLoginCredential)
      })
      .catch(() => {
        /* handled on click */
      })
    return () => {
      cancelled = true
    }
  }, [isNewMode, isEditMode, sessionLoaded, user, clientId, acceptedTerms])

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
    if (busy) return
    setError('')
    setFedcmBlocked(false)
    markUserActionStart(() => setFedcmBlocked(true))
    const roleBtn = loginBtnRef.current?.querySelector<HTMLElement>('div[role="button"]')
    if (roleBtn) {
      roleBtn.click()
    } else if (clientId && loginBtnRef.current) {
      loadGsi()
        .then(() => {
          if (clientId && loginBtnRef.current) {
            initAndRenderGsiButton(clientId, loginBtnRef.current, handleLoginCredential)
            setTimeout(() => {
              loginBtnRef.current?.querySelector<HTMLElement>('div[role="button"]')?.click()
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
    try {
      await api.logout()
      setUser(null)
      setIsAdmin(false)
      if (isNewMode || isEditMode) {
        navigate('/blog', true, true)
      }
    } catch (e: any) {
      setError(e?.message || 'Abmeldung fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  const onDeleteActivePost = async () => {
    if (!post) return
    setConfirmDeleteOpen(false)
    setBusy(true)
    setError('')
    try {
      await api.deleteBlogPost(post.id)
      navigate('/blog', false, true)
    } catch (e: any) {
      setError(e?.message || 'Blog-Beitrag konnte nicht gelöscht werden')
      setBusy(false)
    }
  }

  const renderedArticleHtml = useMemo(() => {
    if (!post?.contentMd) return ''
    return renderMarkdown(post.contentMd).html
  }, [post?.contentMd])

  const handleArticleClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null
    if (!target || !articleRef.current) return
    const trigger = target.closest<HTMLElement>('[data-lightbox-src]')
    if (!trigger) return
    e.preventDefault()
    const triggers = Array.from(articleRef.current.querySelectorAll<HTMLElement>('[data-lightbox-src]'))
    const items: LightboxItem[] = triggers
      .map((el) => ({
        src: el.getAttribute('data-lightbox-src') || '',
        caption: el.getAttribute('data-caption') || '',
      }))
      .filter((item) => Boolean(item.src))
    const idx = triggers.indexOf(trigger)
    if (items.length > 0) {
      setLightboxItems(items)
      setLightboxIndex(idx >= 0 ? idx : 0)
    }
  }

  const visiblePosts =
    filterStatus === 'all' ? posts : posts.filter((p) => p.status === filterStatus)
  const draftCount = posts.filter((p) => p.status === 'draft').length
  const publishedCount = posts.filter((p) => p.status === 'published').length

  return (
    <div class="blog-page">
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

      <main class={`blog-main${isNewMode || isEditMode ? ' is-wide' : ''}`}>
        {error && (
          <p class="acc-msg error" role="alert">
            {error}
          </p>
        )}

        {/* ── Editor Mode (/blog/new or /blog/:slug/edit) ── */}
        {isNewMode || isEditMode ? (
          !sessionLoaded || (isEditMode && postLoading) ? (
            <p class="hint">Lade …</p>
          ) : !user ? (
            <section class="acc-card blog-auth-card">
              <h1>Admin-Anmeldung</h1>
              <p>Melde dich mit deinem Administrator-Konto an, um Blog-Beiträge zu bearbeiten.</p>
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
                <div ref={loginBtnRef} class="acc-google-hidden" aria-hidden="true" />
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
                <p class="acc-msg warning" style={{ marginTop: '1rem', fontSize: '0.9rem' }}>
                  Google-Anmeldung wurde vom Browser blockiert (Drittanbieter-Anmeldung / FedCM).
                </p>
              )}
            </section>
          ) : !isAdmin ? (
            <section class="acc-card blog-auth-card">
              <h1>Kein Admin-Zugriff</h1>
              <p>
                Du bist als <strong>{user.email}</strong> angemeldet, hast aber keine
                Admin-Berechtigung zum Schreiben oder Bearbeiten von Blog-Beiträgen.
              </p>
              <Link href="/blog" class="acc-btn secondary">
                ← Zurück zum Blog
              </Link>
            </section>
          ) : isEditMode && (notFound || !post) ? (
            <section class="acc-card blog-empty-card">
              <h1>Beitrag nicht gefunden</h1>
              <p>Der angeforderte Blog-Beitrag existiert nicht.</p>
              <Link href="/blog" class="acc-btn secondary">
                ← Zurück zum Blog
              </Link>
            </section>
          ) : (
            <BlogEditor
              key={isEditMode ? `edit-${post?.id}` : `new-${newModeSeriesQuery || 'plain'}`}
              initialPost={isEditMode ? post : null}
              existingSeries={seriesList}
              initialSeriesSlug={isNewMode ? newModeSeriesQuery : null}
              onSaved={(saved) => {
                setPost(saved)
                navigate(`/blog/${encodeURIComponent(saved.slug)}`, false, true)
              }}
              onDeleted={() => navigate('/blog', false, true)}
              onCancel={() =>
                navigate(isEditMode && post ? `/blog/${encodeURIComponent(post.slug)}` : '/blog', false, true)
              }
            />
          )
        ) : activeSeriesSlug ? (
          /* ── Series Landing Page (/blog/series/:seriesSlug) ── */
          seriesLoading ? (
            <p class="hint">Lade Serie …</p>
          ) : seriesNotFound ? (
            <section class="acc-card blog-empty-card">
              <h1>Serie nicht gefunden</h1>
              <p>Für diese Serie wurden noch keine veröffentlichten Beiträge gefunden.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '1rem' }}>
                <Link href="/blog" class="acc-btn secondary">
                  ← Zurück zum Blog
                </Link>
                {isAdmin && (
                  <Link
                    href={`/blog/new?series=${encodeURIComponent(activeSeriesSlug)}`}
                    class="acc-btn"
                  >
                    + Ersten Teil schreiben
                  </Link>
                )}
              </div>
            </section>
          ) : (
            <div class="blog-index">
              <div class="blog-breadcrumbs">
                <Link href="/">
                  Quix<Pos />
                </Link>
                <span class="blog-crumb-sep">/</span>
                <Link href="/blog">Blog</Link>
                <span class="blog-crumb-sep">/</span>
                <span class="blog-crumb-current">{renderPosSmallCaps(seriesTitle)}</span>
              </div>

              <div class="blog-intro">
                <div class="blog-intro-text">
                  <p class="blog-kicker">Artikelserie</p>
                  <h1>{renderPosSmallCaps(seriesTitle)}</h1>
                  <p class="blog-lede">
                    {seriesPosts.length === 1
                      ? '1 veröffentlichter Teil in dieser Serie — weitere Teile folgen.'
                      : `${seriesPosts.length} Teile in dieser Serie — in chronologischer Reihenfolge.`}
                  </p>
                </div>

                {isAdmin && (
                  <div class="blog-intro-actions">
                    <Link
                      href={`/blog/new?series=${encodeURIComponent(activeSeriesSlug)}`}
                      class="acc-btn"
                    >
                      + Teil{' '}
                      {Math.max(
                        seriesPosts.length,
                        ...seriesPosts.map((p) => p.seriesOrder ?? 0),
                      ) + 1}{' '}
                      hinzufügen
                    </Link>
                  </div>
                )}
              </div>

              <div class="blog-grid">
                {seriesPosts.map((item, idx) => (
                  <article key={item.id} class="acc-card blog-card">
                    {item.coverImageUrl && (
                      <Link href={`/blog/${encodeURIComponent(item.slug)}`} class="blog-card-thumb">
                        <img src={item.coverImageUrl} alt={item.title} loading="lazy" />
                      </Link>
                    )}
                    <div class="blog-card-body">
                      <div class="blog-card-meta">
                        <span class="blog-series-part-pill">
                          Teil {item.seriesOrder ?? idx + 1}
                        </span>
                        {item.status === 'draft' && (
                          <span class="blog-status-pill is-draft">Entwurf</span>
                        )}
                        <time dateTime={item.publishedAt || item.createdAt}>
                          {fmtDate(item.publishedAt || item.createdAt)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{item.readingMinutes} Min.</span>
                      </div>

                      <h2 class="blog-card-title">
                        <Link href={`/blog/${encodeURIComponent(item.slug)}`}>
                          {renderPosSmallCaps(item.title)}
                        </Link>
                      </h2>

                      <p class="blog-card-excerpt">{item.excerpt}</p>

                      <div class="blog-card-footer">
                        <Link
                          href={`/blog/${encodeURIComponent(item.slug)}`}
                          class="blog-read-more"
                        >
                          Weiterlesen →
                        </Link>
                        {isAdmin && (
                          <Link
                            href={`/blog/${encodeURIComponent(item.slug)}/edit`}
                            class="blog-edit-link"
                          >
                            Bearbeiten
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div class="blog-back-row">
                <Link href="/blog" class="acc-btn secondary">
                  ← Alle Blog-Beiträge
                </Link>
              </div>
            </div>
          )
        ) : activeSlug ? (
          /* ── Article Detail View (/blog/:slug) ── */
          postLoading ? (
            <p class="hint">Lade Beitrag …</p>
          ) : notFound || !post ? (
            <section class="acc-card blog-empty-card">
              <h1>Beitrag nicht gefunden</h1>
              <p>Dieser Blog-Beitrag existiert nicht oder wurde noch nicht veröffentlicht.</p>
              <Link href="/blog" class="acc-btn secondary">
                ← Zurück zum Blog
              </Link>
            </section>
          ) : (
            <div class="blog-detail">
              <div class="blog-breadcrumbs">
                <Link href="/">
                  Quix<Pos />
                </Link>
                <span class="blog-crumb-sep">/</span>
                <Link href="/blog">Blog</Link>
                {post.seriesSlug && (
                  <>
                    <span class="blog-crumb-sep">/</span>
                    <Link href={`/blog/series/${encodeURIComponent(post.seriesSlug)}`}>
                      {renderPosSmallCaps(post.seriesTitle || post.seriesSlug)}
                    </Link>
                  </>
                )}
                <span class="blog-crumb-sep">/</span>
                <span class="blog-crumb-current">{renderPosSmallCaps(post.title)}</span>
              </div>

              <article class="acc-card blog-article-card">
                <header class="blog-article-header">
                  {post.seriesSlug && (
                    <div class="blog-article-series-row">
                      <Link
                        href={`/blog/series/${encodeURIComponent(post.seriesSlug)}`}
                        class="blog-series-badge"
                      >
                        Serie: {post.seriesTitle || post.seriesSlug}
                        {postSeries
                          ? ` · Teil ${postSeries.currentPart} von ${postSeries.totalParts}`
                          : post.seriesOrder
                            ? ` · Teil ${post.seriesOrder}`
                            : ''}
                      </Link>
                    </div>
                  )}

                  <div class="blog-article-meta-row">
                    {post.status === 'draft' && (
                      <span class="blog-status-pill is-draft">Entwurf</span>
                    )}
                    <time dateTime={post.publishedAt || post.createdAt}>
                      {fmtDate(post.publishedAt || post.createdAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>ca. {post.readingMinutes} Min. Lesezeit</span>
                    {post.updatedAt &&
                      post.publishedAt &&
                      post.updatedAt.slice(0, 10) !== post.publishedAt.slice(0, 10) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Aktualisiert: {fmtDate(post.updatedAt)}</span>
                        </>
                      )}
                  </div>

                  <h1>{renderPosSmallCaps(post.title)}</h1>

                  {post.rawExcerpt && <p class="blog-article-lede">{post.rawExcerpt}</p>}

                  {isAdmin && (
                    <div class="blog-admin-article-actions">
                      <Link
                        href={`/blog/${encodeURIComponent(post.slug)}/edit`}
                        class="acc-btn secondary"
                      >
                        Beitrag bearbeiten
                      </Link>
                      <button
                        type="button"
                        class="acc-btn blog-btn-danger"
                        onClick={() => setConfirmDeleteOpen(true)}
                        disabled={busy}
                      >
                        Löschen
                      </button>
                    </div>
                  )}
                </header>

                {post.coverImageUrl && !post.contentMd.includes(post.coverImageUrl) && (
                  <figure class="blog-cover-figure">
                    <img src={post.coverImageUrl} alt={post.title} fetchpriority="high" />
                  </figure>
                )}

                <div
                  ref={articleRef}
                  class="docs-article blog-article-body"
                  onClick={handleArticleClick}
                  dangerouslySetInnerHTML={{ __html: renderedArticleHtml }}
                />
              </article>

              {postSeries && (
                <nav
                  class="acc-card blog-series-box"
                  aria-label={`Artikelserie: ${postSeries.title}`}
                >
                  <div class="blog-series-box-head">
                    <div>
                      <p class="blog-kicker" style={{ marginBottom: '0.2rem' }}>
                        Artikelserie · Teil {postSeries.currentPart} von {postSeries.totalParts}
                      </p>
                      <h2 class="blog-series-box-title">
                        <Link href={`/blog/series/${encodeURIComponent(postSeries.slug)}`}>
                          {renderPosSmallCaps(postSeries.title)}
                        </Link>
                      </h2>
                    </div>
                    {isAdmin && (
                      <Link
                        href={`/blog/new?series=${encodeURIComponent(postSeries.slug)}`}
                        class="acc-btn secondary blog-mini-btn"
                      >
                        + Teil{' '}
                        {Math.max(
                          postSeries.totalParts,
                          ...postSeries.parts.map((p) => p.seriesOrder ?? 0),
                        ) + 1}{' '}
                        schreiben
                      </Link>
                    )}
                  </div>

                  <ol class="blog-series-parts">
                    {postSeries.parts.map((part, idx) => {
                      const isCurrent = part.slug.toLowerCase() === post.slug.toLowerCase()
                      return (
                        <li
                          key={part.id}
                          class={`blog-series-part-item${isCurrent ? ' is-current' : ''}`}
                        >
                          <span class="blog-series-part-num">Teil {part.seriesOrder || idx + 1}</span>
                          {isCurrent ? (
                            <span class="blog-series-part-title" aria-current="page">
                              {renderPosSmallCaps(part.title)}
                              <span class="blog-series-current-tag">Aktueller Beitrag</span>
                            </span>
                          ) : (
                            <Link
                              href={`/blog/${encodeURIComponent(part.slug)}`}
                              class="blog-series-part-title"
                            >
                              {renderPosSmallCaps(part.title)}
                              {part.status === 'draft' && (
                                <span class="blog-status-pill is-draft">Entwurf</span>
                              )}
                            </Link>
                          )}
                        </li>
                      )
                    })}
                  </ol>

                  {(postSeries.prev || postSeries.next) && (
                    <div class="blog-series-prevnext">
                      {postSeries.prev ? (
                        <Link
                          href={`/blog/${encodeURIComponent(postSeries.prev.slug)}`}
                          class="blog-series-nav-card"
                        >
                          <span class="blog-series-nav-dir">← Vorheriger Teil</span>
                          <span class="blog-series-nav-title">
                            {renderPosSmallCaps(postSeries.prev.title)}
                          </span>
                        </Link>
                      ) : (
                        <div />
                      )}
                      {postSeries.next && (
                        <Link
                          href={`/blog/${encodeURIComponent(postSeries.next.slug)}`}
                          class="blog-series-nav-card is-next"
                        >
                          <span class="blog-series-nav-dir">Nächster Teil →</span>
                          <span class="blog-series-nav-title">
                            {renderPosSmallCaps(postSeries.next.title)}
                          </span>
                        </Link>
                      )}
                    </div>
                  )}
                </nav>
              )}

              <div class="blog-back-row">
                <Link href="/blog" class="acc-btn secondary">
                  ← Alle Beiträge
                </Link>
                <div class="blog-feed-links" aria-label="Feeds & Rohformat">
                  <a href={`/api/blog/${encodeURIComponent(post.slug)}.md`} target="_blank" rel="noopener noreferrer">
                    Markdown
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="/blog/rss.xml" target="_blank" rel="noopener noreferrer">
                    RSS
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="/blog/atom.xml" target="_blank" rel="noopener noreferrer">
                    Atom
                  </a>
                </div>
              </div>

              {post.status === 'published' && (
                <BlogComments
                  slug={post.slug}
                  user={user}
                  clientId={clientId}
                  isAdmin={isAdmin}
                  onUserLoggedIn={(loggedIn) => {
                    setUser(loggedIn)
                    setIsAdmin(Boolean(loggedIn.isAdmin))
                  }}
                />
              )}

              <DocsLightbox
                items={lightboxItems}
                activeIndex={lightboxIndex}
                onChangeIndex={setLightboxIndex}
                onClose={() => setLightboxIndex(null)}
              />

              <ConfirmDialog
                open={confirmDeleteOpen}
                title="Blog-Beitrag löschen?"
                message="Der Beitrag und alle zugehörigen Kommentare werden dauerhaft gelöscht."
                confirmLabel="Beitrag löschen"
                cancelLabel="Abbrechen"
                danger
                onConfirm={() => void onDeleteActivePost()}
                onCancel={() => setConfirmDeleteOpen(false)}
              />
            </div>
          )
        ) : (
          /* ── Blog Index View (/blog) ── */
          <div class="blog-index">
            <div class="blog-intro">
              <div class="blog-intro-text">
                <p class="blog-kicker">Neuigkeiten &amp; Praxis</p>
                <h1>
                  Quix<Pos /> Blog
                </h1>
                <p class="blog-lede">
                  Release-Highlights, Tipps für den Ladenalltag, TSE- &amp; Hardware-Einblicke und
                  Hintergründe zur Entwicklung von Quix<Pos />.
                </p>
                <div class="blog-feed-links" aria-label="Blog-Feeds & Markdown">
                  <a href="/blog/rss.xml" target="_blank" rel="noopener noreferrer">
                    RSS
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="/blog/atom.xml" target="_blank" rel="noopener noreferrer">
                    Atom
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href="/api/blog/index.md" target="_blank" rel="noopener noreferrer">
                    Markdown
                  </a>
                </div>
              </div>

              {isAdmin && (
                <div class="blog-intro-actions">
                  <Link href="/blog/new" class="acc-btn">
                    + Neuer Beitrag
                  </Link>
                </div>
              )}
            </div>

            {seriesList.length > 0 && (
              <nav class="blog-series-strip" aria-label="Artikelserien">
                <span class="blog-series-strip-label">Serien:</span>
                {seriesList.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/blog/series/${encodeURIComponent(s.slug)}`}
                    class="blog-series-pill"
                  >
                    <span>{renderPosSmallCaps(s.title)}</span>
                    <span class="blog-series-pill-count">
                      {s.count} {s.count === 1 ? 'Teil' : 'Teile'}
                    </span>
                  </Link>
                ))}
              </nav>
            )}

            {isAdmin && posts.length > 0 && (
              <div class="blog-filters" role="tablist" aria-label="Status filtern">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterStatus === 'all'}
                  class={`blog-chip${filterStatus === 'all' ? ' is-active' : ''}`}
                  onClick={() => setFilterStatus('all')}
                >
                  Alle ({posts.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterStatus === 'published'}
                  class={`blog-chip${filterStatus === 'published' ? ' is-active' : ''}`}
                  onClick={() => setFilterStatus('published')}
                >
                  Veröffentlicht ({publishedCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterStatus === 'draft'}
                  class={`blog-chip${filterStatus === 'draft' ? ' is-active' : ''}`}
                  onClick={() => setFilterStatus('draft')}
                >
                  Entwürfe ({draftCount})
                </button>
              </div>
            )}

            {listLoading ? (
              <p class="hint">Lade Beiträge …</p>
            ) : visiblePosts.length === 0 ? (
              <div class="acc-card blog-empty-card">
                <p>
                  {posts.length === 0
                    ? 'Noch keine Blog-Beiträge vorhanden.'
                    : 'Keine Beiträge in dieser Ansicht.'}
                </p>
                {isAdmin && (
                  <Link href="/blog/new" class="acc-btn">
                    Ersten Beitrag schreiben
                  </Link>
                )}
              </div>
            ) : (
              <div class="blog-grid">
                {visiblePosts.map((item) => (
                  <article key={item.id} class="acc-card blog-card">
                    {item.coverImageUrl && (
                      <Link href={`/blog/${encodeURIComponent(item.slug)}`} class="blog-card-thumb">
                        <img src={item.coverImageUrl} alt={item.title} loading="lazy" />
                      </Link>
                    )}
                    <div class="blog-card-body">
                      {item.seriesSlug && (
                        <div class="blog-card-series-row">
                          <Link
                            href={`/blog/series/${encodeURIComponent(item.seriesSlug)}`}
                            class="blog-series-badge"
                          >
                            Serie: {item.seriesTitle || item.seriesSlug}
                            {item.seriesOrder ? ` · Teil ${item.seriesOrder}` : ''}
                          </Link>
                        </div>
                      )}
                      <div class="blog-card-meta">
                        {item.status === 'draft' && (
                          <span class="blog-status-pill is-draft">Entwurf</span>
                        )}
                        <time dateTime={item.publishedAt || item.createdAt}>
                          {fmtDate(item.publishedAt || item.createdAt)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{item.readingMinutes} Min.</span>
                        {item.commentCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {item.commentCount}{' '}
                              {item.commentCount === 1 ? 'Kommentar' : 'Kommentare'}
                            </span>
                          </>
                        )}
                      </div>

                      <h2 class="blog-card-title">
                        <Link href={`/blog/${encodeURIComponent(item.slug)}`}>
                          {renderPosSmallCaps(item.title)}
                        </Link>
                      </h2>

                      <p class="blog-card-excerpt">{item.excerpt}</p>

                      <div class="blog-card-footer">
                        <Link
                          href={`/blog/${encodeURIComponent(item.slug)}`}
                          class="blog-read-more"
                        >
                          Weiterlesen →
                        </Link>
                        {isAdmin && (
                          <Link
                            href={`/blog/${encodeURIComponent(item.slug)}/edit`}
                            class="blog-edit-link"
                          >
                            Bearbeiten
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

export default BlogRoute
