import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import * as api from '../api'
import type { BlogImageUpload, BlogPost, BlogSeriesSummary, BlogStatus } from '../api'
import { renderMarkdown } from '../docs/markdown-renderer'
import { ConfirmDialog } from './ConfirmDialog'

export interface BlogEditorProps {
  initialPost?: BlogPost | null
  existingSeries?: BlogSeriesSummary[]
  initialSeriesSlug?: string | null
  onSaved: (post: BlogPost) => void
  onDeleted?: () => void
  onCancel: () => void
}

function slugifyClient(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140)
}

function extractImageIdsFromMarkdown(md: string): string[] {
  const ids: string[] = []
  const seen = new Set<string>()
  const re = /\/api\/blog\/images\/([a-zA-Z0-9._-]+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(md)) !== null) {
    const id = decodeURIComponent(m[1])
    if (!seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  return ids
}

function captionFromFilename(filename: string): string {
  return (
    filename
      .replace(/\.[a-z0-9]+$/i, '')
      .replace(/[-_]+/g, ' ')
      .trim() || 'Bild'
  )
}

export function BlogEditor({
  initialPost,
  existingSeries = [],
  initialSeriesSlug = null,
  onSaved,
  onDeleted,
  onCancel,
}: BlogEditorProps) {
  const isEditing = Boolean(initialPost)

  const prefilledSeries = useMemo(() => {
    if (initialPost || !initialSeriesSlug) return null
    return (
      existingSeries.find((s) => s.slug.toLowerCase() === initialSeriesSlug.toLowerCase()) || {
        slug: initialSeriesSlug,
        title: initialSeriesSlug,
        count: 0,
        maxOrder: 0,
        coverImageUrl: null,
      }
    )
  }, [initialPost, initialSeriesSlug, existingSeries])

  const [title, setTitle] = useState(initialPost?.title ?? '')
  const [slug, setSlug] = useState(initialPost?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost))
  const [excerpt, setExcerpt] = useState(initialPost?.rawExcerpt ?? '')
  const [seriesTitle, setSeriesTitle] = useState(
    initialPost?.seriesTitle ?? prefilledSeries?.title ?? '',
  )
  const [seriesOrder, setSeriesOrder] = useState<string>(() => {
    if (initialPost?.seriesOrder != null) return String(initialPost.seriesOrder)
    if (prefilledSeries) return String((prefilledSeries.maxOrder || prefilledSeries.count || 0) + 1)
    return ''
  })
  const [contentMd, setContentMd] = useState(initialPost?.contentMd ?? '')
  const [coverImageId, setCoverImageId] = useState<string | null>(initialPost?.coverImageId ?? null)
  const [status, setStatus] = useState<BlogStatus>(initialPost?.status ?? 'draft')

  // Sync prefilled series once existingSeries finishes loading on /blog/new?series=...
  useEffect(() => {
    if (initialPost || !initialSeriesSlug || !existingSeries.length) return
    const match = existingSeries.find(
      (s) => s.slug.toLowerCase() === initialSeriesSlug.toLowerCase(),
    )
    if (match) {
      setSeriesTitle((prev) => (!prev || prev === initialSeriesSlug ? match.title : prev))
      setSeriesOrder((prev) => (!prev || prev === '1' ? String((match.maxOrder || match.count) + 1) : prev))
    }
  }, [initialPost, initialSeriesSlug, existingSeries])

  const [uploadedImages, setUploadedImages] = useState<BlogImageUpload[]>(() => {
    const existingIds = new Set<string>()
    const list: BlogImageUpload[] = []
    if (initialPost?.coverImageId) existingIds.add(initialPost.coverImageId)
    for (const id of extractImageIdsFromMarkdown(initialPost?.contentMd ?? '')) {
      existingIds.add(id)
    }
    for (const id of existingIds) {
      list.push({
        id,
        url: `/api/blog/images/${encodeURIComponent(id)}`,
        filename: id,
        mimeType: 'image/*',
        sizeBytes: 0,
        createdAt: '',
      })
    }
    return list
  })

  const [mobileTab, setMobileTab] = useState<'write' | 'preview'>('write')
  const [dragActive, setDragActive] = useState(false)
  const [uploadingCount, setUploadingCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isDirty = useMemo(() => {
    if (!initialPost) {
      return Boolean(title.trim() || contentMd.trim() || excerpt.trim())
    }
    return (
      title !== initialPost.title ||
      slug !== initialPost.slug ||
      excerpt !== (initialPost.rawExcerpt ?? '') ||
      seriesTitle !== (initialPost.seriesTitle ?? '') ||
      seriesOrder !== (initialPost.seriesOrder != null ? String(initialPost.seriesOrder) : '') ||
      contentMd !== initialPost.contentMd ||
      coverImageId !== (initialPost.coverImageId ?? null) ||
      status !== initialPost.status
    )
  }, [initialPost, title, slug, excerpt, seriesTitle, seriesOrder, contentMd, coverImageId, status])

  useEffect(() => {
    if (typeof window === 'undefined' || !isDirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  const previewHtml = useMemo(() => {
    if (!contentMd.trim()) {
      return '<p class="hint">Die Live-Vorschau erscheint hier, sobald du Markdown eingibst …</p>'
    }
    return renderMarkdown(contentMd).html
  }, [contentMd])

  const onTitleInput = (val: string) => {
    setTitle(val)
    if (!slugTouched) {
      setSlug(slugifyClient(val))
    }
  }

  const insertAtCursor = (snippet: string, selectStartOffset = 0, selectLength = 0) => {
    const el = textareaRef.current
    if (!el) {
      setContentMd((prev) => `${prev}${prev.endsWith('\n') || !prev ? '' : '\n'}${snippet}`)
      return
    }
    const start = el.selectionStart ?? contentMd.length
    const end = el.selectionEnd ?? contentMd.length
    const next = `${contentMd.slice(0, start)}${snippet}${contentMd.slice(end)}`
    setContentMd(next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + (selectStartOffset || snippet.length)
      el.setSelectionRange(pos, pos + selectLength)
    })
  }

  const wrapSelection = (before: string, after: string, fallbackText: string) => {
    const el = textareaRef.current
    if (!el) {
      insertAtCursor(`${before}${fallbackText}${after}`)
      return
    }
    const start = el.selectionStart ?? contentMd.length
    const end = el.selectionEnd ?? contentMd.length
    const selected = contentMd.slice(start, end) || fallbackText
    const replacement = `${before}${selected}${after}`
    const next = `${contentMd.slice(0, start)}${replacement}${contentMd.slice(end)}`
    setContentMd(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    })
  }

  const handleUploadFiles = async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'))
    if (imageFiles.length === 0) {
      setError('Bitte wähle mindestens eine Bilddatei (PNG, JPEG, WebP, GIF oder AVIF).')
      return
    }
    setError('')
    setInfo('')

    for (const file of imageFiles) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`"${file.name}" ist größer als 5 MB und wurde übersprungen.`)
        continue
      }

      const token = `![Wird hochgeladen: ${file.name} …](#uploading-${Date.now()}-${Math.random().toString(36).slice(2, 6)})`
      const el = textareaRef.current
      const start = el?.selectionStart ?? contentMd.length
      const end = el?.selectionEnd ?? contentMd.length
      const prefix = start > 0 && contentMd[start - 1] !== '\n' ? '\n\n' : ''
      const suffix = end < contentMd.length && contentMd[end] !== '\n' ? '\n\n' : '\n'
      const placeholderBlock = `${prefix}${token}${suffix}`

      setContentMd((prev) => {
        const s = Math.min(start, prev.length)
        const en = Math.min(end, prev.length)
        return `${prev.slice(0, s)}${placeholderBlock}${prev.slice(en)}`
      })

      setUploadingCount((c) => c + 1)
      try {
        const uploaded = await api.uploadBlogImage(file)
        const caption = captionFromFilename(file.name)
        const mdImage = `![${caption}](${uploaded.url})`
        setContentMd((prev) => prev.replace(token, mdImage))
        setUploadedImages((prev) => [uploaded, ...prev.filter((img) => img.id !== uploaded.id)])
        setInfo(`Bild "${uploaded.filename}" hochgeladen und eingefügt.`)
      } catch (err: any) {
        setContentMd((prev) => prev.replace(placeholderBlock, '').replace(token, ''))
        setError(err?.message || `Upload von "${file.name}" fehlgeschlagen`)
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1))
      }
    }
  }

  const onPaste = (e: ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return
    const files: File[] = []
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile()
        if (f) files.push(f)
      }
    }
    if (files.length > 0) {
      e.preventDefault()
      void handleUploadFiles(files)
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer?.files?.length) {
      void handleUploadFiles(e.dataTransfer.files)
    }
  }

  const onSave = async (targetStatus: BlogStatus) => {
    if (saving || uploadingCount > 0) return
    setSaving(true)
    setError('')
    setInfo('')
    try {
      const cleanSeriesTitle = seriesTitle.trim()
      const matchedSeries = cleanSeriesTitle
        ? existingSeries.find(
            (s) =>
              s.title.toLowerCase() === cleanSeriesTitle.toLowerCase() ||
              s.slug.toLowerCase() === cleanSeriesTitle.toLowerCase(),
          )
        : null
      const parsedOrder = seriesOrder.trim() ? Number(seriesOrder.trim()) : null
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        excerpt: excerpt.trim(),
        contentMd: contentMd.trim(),
        coverImageId,
        seriesTitle: cleanSeriesTitle || null,
        seriesSlug: cleanSeriesTitle ? (matchedSeries?.slug ?? slugifyClient(cleanSeriesTitle)) : null,
        seriesOrder: cleanSeriesTitle && parsedOrder && Number.isInteger(parsedOrder) ? parsedOrder : null,
        status: targetStatus,
      }
      const { post } = isEditing
        ? await api.updateBlogPost(initialPost!.id, payload)
        : await api.createBlogPost(payload)
      setStatus(post.status)
      onSaved(post)
    } catch (err: any) {
      setError(err?.message || 'Blog-Beitrag konnte nicht gespeichert werden')
    } finally {
      setSaving(false)
    }
  }

  const onDeletePost = async () => {
    if (!initialPost) return
    setConfirmDeleteOpen(false)
    setDeleting(true)
    setError('')
    try {
      await api.deleteBlogPost(initialPost.id)
      onDeleted?.()
    } catch (err: any) {
      setError(err?.message || 'Blog-Beitrag konnte nicht gelöscht werden')
      setDeleting(false)
    }
  }

  const onCancelClick = () => {
    if (isDirty) {
      setConfirmDiscardOpen(true)
    } else {
      onCancel()
    }
  }

  return (
    <div class="blog-editor">
      <div class="blog-editor-header">
        <div>
          <p class="blog-kicker">Admin · Blog-Editor</p>
          <h1>{isEditing ? 'Beitrag bearbeiten' : 'Neuen Blog-Beitrag schreiben'}</h1>
        </div>
        <div class="blog-editor-header-actions">
          <button type="button" class="acc-btn secondary" onClick={onCancelClick} disabled={saving}>
            Abbrechen
          </button>
          {isEditing && (
            <button
              type="button"
              class="acc-btn blog-btn-danger"
              onClick={() => setConfirmDeleteOpen(true)}
              disabled={saving || deleting}
            >
              Löschen
            </button>
          )}
        </div>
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

      <div class="acc-card blog-editor-meta">
        <div class="blog-editor-meta-grid">
          <div class="blog-field">
            <label for="blog-edit-title">Titel *</label>
            <input
              id="blog-edit-title"
              type="text"
              required
              minLength={3}
              maxLength={200}
              value={title}
              onInput={(e) => onTitleInput((e.target as HTMLInputElement).value)}
              placeholder="z. B. Neues TSE-Update für QuixPOS"
              disabled={saving}
            />
          </div>

          <div class="blog-field">
            <label for="blog-edit-slug">
              Slug <span class="acc-optional">(/blog/{slug || 'mein-beitrag'})</span>
            </label>
            <input
              id="blog-edit-slug"
              type="text"
              maxLength={140}
              value={slug}
              onInput={(e) => {
                setSlugTouched(true)
                setSlug((e.target as HTMLInputElement).value.toLowerCase())
              }}
              placeholder="neues-tse-update"
              disabled={saving}
            />
          </div>
        </div>

        <div class="blog-field">
          <label for="blog-edit-excerpt">
            Kurzbeschreibung <span class="acc-optional">(optional, sonst automatisch aus Text)</span>
          </label>
          <textarea
            id="blog-edit-excerpt"
            class="blog-autogrow"
            rows={2}
            maxLength={500}
            value={excerpt}
            onInput={(e) => setExcerpt((e.target as HTMLTextAreaElement).value)}
            placeholder="Kurzer Teaser für die Blog-Übersicht und Suchmaschinen …"
            disabled={saving}
          />
        </div>

        <div class="blog-editor-series-grid">
          <div class="blog-field">
            <label for="blog-edit-series">
              Serie <span class="acc-optional">(optional, z. B. Utopia-proximate Pareto-knee)</span>
            </label>
            <input
              id="blog-edit-series"
              type="text"
              list="blog-series-suggestions"
              maxLength={200}
              value={seriesTitle}
              onInput={(e) => {
                const val = (e.target as HTMLInputElement).value
                setSeriesTitle(val)
                const match = existingSeries.find(
                  (s) => s.title.toLowerCase() === val.trim().toLowerCase(),
                )
                if (match && !seriesOrder.trim()) {
                  setSeriesOrder(String((match.maxOrder || match.count) + 1))
                }
              }}
              placeholder="Keiner Serie zugeordnet"
              disabled={saving}
            />
            {existingSeries.length > 0 && (
              <datalist id="blog-series-suggestions">
                {existingSeries.map((s) => (
                  <option key={s.slug} value={s.title} />
                ))}
              </datalist>
            )}
          </div>

          <div class="blog-field">
            <label for="blog-edit-series-order">
              Teil # <span class="acc-optional">(Reihenfolge)</span>
            </label>
            <input
              id="blog-edit-series-order"
              type="number"
              min={1}
              max={9999}
              value={seriesOrder}
              onInput={(e) => setSeriesOrder((e.target as HTMLInputElement).value)}
              placeholder="1"
              disabled={saving || !seriesTitle.trim()}
            />
          </div>
        </div>
      </div>

      <div class="acc-card blog-editor-workspace">
        <div class="blog-editor-toolbar" role="toolbar" aria-label="Markdown-Werkzeuge">
          <div class="blog-toolbar-group">
            <button type="button" class="blog-tool-btn" onClick={() => insertAtCursor('\n## Überschrift\n', 4, 11)} title="Überschrift H2">
              H2
            </button>
            <button type="button" class="blog-tool-btn" onClick={() => insertAtCursor('\n### Unterüberschrift\n', 5, 16)} title="Überschrift H3">
              H3
            </button>
            <button type="button" class="blog-tool-btn" onClick={() => wrapSelection('**', '**', 'Fett')} title="Fett">
              <strong>B</strong>
            </button>
            <button type="button" class="blog-tool-btn" onClick={() => wrapSelection('*', '*', 'Kursiv')} title="Kursiv">
              <em>I</em>
            </button>
            <button type="button" class="blog-tool-btn" onClick={() => wrapSelection('[', '](https://)', 'Linktext')} title="Link">
              Link
            </button>
            <button type="button" class="blog-tool-btn" onClick={() => insertAtCursor('\n- Punkt 1\n- Punkt 2\n', 3, 7)} title="Liste">
              Liste
            </button>
            <button type="button" class="blog-tool-btn" onClick={() => insertAtCursor('\n```\nCode\n```\n', 5, 4)} title="Codeblock">
              Code
            </button>
            <button
              type="button"
              class="blog-tool-btn"
              onClick={() => insertAtCursor('\n> [!TIP]\n> Kurzer Hinweis oder Tipp.\n', 12, 27)}
              title="Hinweis-Box"
            >
              Hinweis
            </button>
          </div>

          <div class="blog-toolbar-group">
            <button
              type="button"
              class="blog-tool-btn is-accent"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingCount > 0 || saving}
            >
              {uploadingCount > 0 ? 'Lade Bild hoch …' : '+ Bild einfügen'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                const input = e.target as HTMLInputElement
                if (input.files?.length) {
                  void handleUploadFiles(input.files)
                  input.value = ''
                }
              }}
            />
          </div>

          <div class="blog-mobile-tabs" role="tablist" aria-label="Editor-Ansicht">
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'write'}
              class={`blog-chip${mobileTab === 'write' ? ' is-active' : ''}`}
              onClick={() => setMobileTab('write')}
            >
              Schreiben
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'preview'}
              class={`blog-chip${mobileTab === 'preview' ? ' is-active' : ''}`}
              onClick={() => setMobileTab('preview')}
            >
              Vorschau
            </button>
          </div>
        </div>

        <div class={`blog-split-pane tab-${mobileTab}`}>
          <div
            class={`blog-editor-pane${dragActive ? ' is-drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
          >
            <textarea
              ref={textareaRef}
              class="blog-md-textarea"
              aria-label="Markdown-Inhalt"
              value={contentMd}
              onInput={(e) => setContentMd((e.target as HTMLTextAreaElement).value)}
              onPaste={onPaste}
              placeholder="Schreibe deinen Blog-Beitrag als Markdown …&#10;&#10;Tipp: Bilder einfach per Drag & Drop hineinziehen, per Strg+V aus der Zwischenablage einfügen oder oben über „+ Bild einfügen“ hochladen."
              disabled={saving}
            />
            <div class="blog-editor-drop-hint">
              Bilder per Drag &amp; Drop, Zwischenablage (Strg+V) oder Button einfügen (PNG, JPEG, WebP, GIF, AVIF, max. 5 MB)
            </div>
          </div>

          <div class="blog-preview-pane" aria-label="Live-Vorschau">
            <div class="blog-preview-label">Live-Vorschau</div>
            <article class="docs-article blog-article-body" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </div>
        </div>

        {uploadedImages.length > 0 && (
          <div class="blog-image-strip">
            <div class="blog-image-strip-head">
              <strong>Bilder in diesem Beitrag</strong>
              {coverImageId && (
                <button
                  type="button"
                  class="blog-link-btn"
                  onClick={() => setCoverImageId(null)}
                >
                  Titelbild entfernen
                </button>
              )}
            </div>
            <div class="blog-image-strip-grid">
              {uploadedImages.map((img) => {
                const isCover = coverImageId === img.id
                return (
                  <div key={img.id} class={`blog-image-thumb${isCover ? ' is-cover' : ''}`}>
                    <img src={img.url} alt={img.filename} loading="lazy" />
                    <div class="blog-image-thumb-actions">
                      <button
                        type="button"
                        class="blog-mini-chip"
                        onClick={() =>
                          insertAtCursor(`\n![${captionFromFilename(img.filename)}](${img.url})\n`)
                        }
                        title="Im Text einfügen"
                      >
                        Einfügen
                      </button>
                      <button
                        type="button"
                        class={`blog-mini-chip${isCover ? ' is-active' : ''}`}
                        onClick={() => setCoverImageId(isCover ? null : img.id)}
                        title="Als Titelbild festlegen"
                      >
                        {isCover ? '★ Titelbild' : 'Titelbild'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div class="blog-editor-footer">
          <div class="blog-editor-status">
            Status:{' '}
            <span class={`blog-status-pill is-${status}`}>
              {status === 'published' ? 'Veröffentlicht' : 'Entwurf'}
            </span>
          </div>

          <div class="blog-editor-save-actions">
            <button
              type="button"
              class="acc-btn secondary"
              onClick={() => void onSave('draft')}
              disabled={saving || uploadingCount > 0 || title.trim().length < 3 || !contentMd.trim()}
            >
              {saving ? 'Speichere …' : 'Als Entwurf speichern'}
            </button>
            <button
              type="button"
              class="acc-btn"
              onClick={() => void onSave('published')}
              disabled={saving || uploadingCount > 0 || title.trim().length < 3 || !contentMd.trim()}
            >
              {saving
                ? 'Speichere …'
                : status === 'published'
                  ? 'Änderungen veröffentlichen'
                  : 'Veröffentlichen'}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Blog-Beitrag löschen?"
        message="Der Beitrag und alle zugehörigen Kommentare werden dauerhaft gelöscht."
        confirmLabel="Beitrag löschen"
        cancelLabel="Abbrechen"
        danger
        onConfirm={() => void onDeletePost()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      <ConfirmDialog
        open={confirmDiscardOpen}
        title="Ungespeicherte Änderungen verwerfen?"
        message="Deine aktuellen Änderungen im Editor wurden noch nicht gespeichert."
        confirmLabel="Verwerfen"
        cancelLabel="Weiter bearbeiten"
        danger
        onConfirm={() => {
          setConfirmDiscardOpen(false)
          onCancel()
        }}
        onCancel={() => setConfirmDiscardOpen(false)}
      />
    </div>
  )
}
