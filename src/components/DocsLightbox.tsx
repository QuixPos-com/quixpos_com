import { Component, createRef } from 'preact'

export interface LightboxItem {
  src: string
  caption: string
}

export interface DocsLightboxProps {
  items: LightboxItem[]
  activeIndex: number | null
  onChangeIndex: (nextIndex: number) => void
  onClose: () => void
}

export class DocsLightbox extends Component<DocsLightboxProps> {
  private dialogRef = createRef<HTMLDialogElement>()

  componentDidMount() {
    this.syncDialogState()
    const dialog = this.dialogRef.current
    if (dialog && typeof window !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', this.handleSafariBackdropClick)
    }
  }

  componentWillUnmount() {
    const dialog = this.dialogRef.current
    if (dialog) {
      dialog.removeEventListener('click', this.handleSafariBackdropClick)
      if (dialog.open) dialog.close()
    }
  }

  componentDidUpdate(prevProps: DocsLightboxProps) {
    if (prevProps.activeIndex !== this.props.activeIndex) {
      this.syncDialogState()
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

  private handleSafariBackdropClick = (event: MouseEvent) => {
    const dialog = this.dialogRef.current
    if (!dialog || event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    const inside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width
    if (!inside) {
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

  render() {
    const { items, activeIndex, onChangeIndex } = this.props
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
