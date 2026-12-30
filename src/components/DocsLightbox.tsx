import { Component, createRef } from 'preact'

export interface LightboxItem {
  src: string
  caption: string
  anchor?: string
}

export interface DocsLightboxProps {
  items: LightboxItem[]
  activeIndex: number | null
  onChangeIndex: (nextIndex: number) => void
  onClose: () => void
}

interface DocsLightboxState {
  copyStatus: 'idle' | 'copied' | 'failed'
  copyAnnouncement: string
}

let lastCopyAnnouncement = ''

function legacyCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false
  const previousFocus = document.activeElement as HTMLElement | null
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
    previousFocus?.focus?.({ preventScroll: true })
  }
}

export class DocsLightbox extends Component<DocsLightboxProps, DocsLightboxState> {
  private dialogRef = createRef<HTMLDialogElement>()
  private copyTimer: number | null = null
  private pressedOutside = false

  state: DocsLightboxState = {
    copyStatus: 'idle',
    copyAnnouncement: '',
  }

  componentDidMount() {
    this.syncDialogState()
    const dialog = this.dialogRef.current
    if (dialog && typeof window !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', this.handleFallbackPointerDown)
      dialog.addEventListener('pointerup', this.handleFallbackPointerUp)
    }
  }

  componentWillUnmount() {
    this.clearCopyFeedback()
    const dialog = this.dialogRef.current
    if (dialog) {
      dialog.removeEventListener('pointerdown', this.handleFallbackPointerDown)
      dialog.removeEventListener('pointerup', this.handleFallbackPointerUp)
      if (dialog.open) dialog.close()
    }
  }

  componentDidUpdate(prevProps: DocsLightboxProps) {
    if (prevProps.activeIndex !== this.props.activeIndex) {
      this.clearCopyFeedback()
      this.syncDialogState()
    }
  }

  private clearCopyFeedback() {
    if (this.copyTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.copyTimer)
      this.copyTimer = null
    }
    if (this.state.copyStatus !== 'idle' || this.state.copyAnnouncement) {
      this.setState({ copyStatus: 'idle', copyAnnouncement: '' })
    }
  }

  private syncDialogState() {
    const dialog = this.dialogRef.current
    if (!dialog || typeof window === 'undefined') return
    const isOpen = this.props.activeIndex !== null && this.props.items.length > 0
    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }

  private isPointerOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
    const rect = dialog.getBoundingClientRect()
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
  }

  private handleFallbackPointerDown = (event: PointerEvent) => {
    const dialog = this.dialogRef.current
    if (!dialog) return
    this.pressedOutside = this.isPointerOutsideDialog(event, dialog)
  }

  private handleFallbackPointerUp = (event: PointerEvent) => {
    const dialog = this.dialogRef.current
    if (!dialog) return
    const shouldClose = this.pressedOutside && this.isPointerOutsideDialog(event, dialog)
    this.pressedOutside = false
    if (shouldClose && dialog.open) {
      dialog.close()
    }
  }

  private handleCloseEvent = () => {
    if (this.props.activeIndex !== null) {
      this.props.onClose()
    }
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const { items, activeIndex, onChangeIndex } = this.props
    if (activeIndex === null || items.length <= 1) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      onChangeIndex((activeIndex - 1 + items.length) % items.length)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      onChangeIndex((activeIndex + 1) % items.length)
    }
  }

  private handleCopyLink = async () => {
    if (typeof window === 'undefined') return
    const { items, activeIndex } = this.props
    const current = activeIndex !== null ? items[activeIndex] ?? null : null
    if (!current?.anchor) return

    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${current.anchor}`
    let ok = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        ok = true
      } else {
        ok = legacyCopyText(url)
      }
    } catch {
      ok = legacyCopyText(url)
    }

    if (this.copyTimer !== null) {
      window.clearTimeout(this.copyTimer)
      this.copyTimer = null
    }
    let msg = ok ? 'Link kopiert' : 'Kopieren fehlgeschlagen'
    if (msg === lastCopyAnnouncement) {
      msg += '\u00A0'
    }
    lastCopyAnnouncement = msg

    this.setState({ copyStatus: ok ? 'copied' : 'failed', copyAnnouncement: '' }, () => {
      window.requestAnimationFrame(() => {
        this.setState({ copyAnnouncement: msg })
      })
    })

    this.copyTimer = window.setTimeout(() => {
      this.copyTimer = null
      this.setState({ copyStatus: 'idle', copyAnnouncement: '' })
    }, 2200)
  }

  render() {
    const { items, activeIndex, onChangeIndex } = this.props
    const { copyStatus, copyAnnouncement } = this.state
    const current = activeIndex !== null ? items[activeIndex] ?? null : null
    const multi = items.length > 1

    return (
      <dialog
        ref={this.dialogRef}
        class="docs-lightbox-dialog"
        aria-labelledby="docs-lightbox-caption"
        onClose={this.handleCloseEvent}
        onKeyDown={this.handleKeyDown}
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {current ? (
          <div class="docs-lightbox-frame">
            <div class="docs-lightbox-topbar">
              <span class="docs-lightbox-counter">
                {activeIndex! + 1} / {items.length}
              </span>
              <div class="docs-lightbox-controls">
                {current.anchor ? (
                  <span class="docs-lightbox-copy-wrap">
                    <button
                      type="button"
                      class="docs-lightbox-btn docs-lightbox-copy-btn"
                      onClick={() => void this.handleCopyLink()}
                      data-copied={copyStatus === 'copied' ? '' : undefined}
                      data-failed={copyStatus === 'failed' ? '' : undefined}
                    >
                      <span aria-hidden="true">{copyStatus === 'copied' ? '✓' : '#'}</span>
                      <span>Link kopieren</span>
                    </button>
                    <span class="docs-lightbox-copy-tip" role="status">
                      {copyAnnouncement}
                    </span>
                  </span>
                ) : null}
                <a
                  class="docs-lightbox-btn"
                  href={current.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bild in Originalgröße öffnen"
                >
                  Original ↗
                </a>
                <form method="dialog">
                  <button type="submit" class="docs-lightbox-btn docs-lightbox-close-btn" aria-label="Schließen">
                    ×
                  </button>
                </form>
              </div>
            </div>

            <div class="docs-lightbox-stage">
              <img
                class="docs-lightbox-img"
                src={current.src}
                alt={current.caption || 'Vollbildansicht'}
                fetchpriority="low"
              />
            </div>

            <div class="docs-lightbox-footer">
              <p id="docs-lightbox-caption" class="docs-lightbox-caption">
                {current.caption || 'Bildansicht'}
              </p>
              {multi ? (
                <div class="docs-lightbox-nav">
                  <button
                    type="button"
                    class="docs-lightbox-btn"
                    onClick={() => onChangeIndex((activeIndex! - 1 + items.length) % items.length)}
                  >
                    ← Zurück
                  </button>
                  <button
                    type="button"
                    class="docs-lightbox-btn"
                    onClick={() => onChangeIndex((activeIndex! + 1) % items.length)}
                  >
                    Weiter →
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    )
  }
}
