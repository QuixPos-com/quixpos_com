import { Component, createRef } from 'preact'
import { resolveLatestAndroidApk } from '../apkDownload'
import type { DocCategory, DocPage } from '../docs/docs-data'
import { renderMarkdown } from '../docs/markdown-renderer'
import type { LightboxItem } from './DocsLightbox'
import { Pos, renderPosSmallCaps } from './PosText'
import { Link } from './Router'

const CATEGORY_BUG_COMPONENT: Record<string, string> = {
  'erste-schritte': 'general',
  'android-kasse-betrieb': 'pos-android',
  'android-hardware-druck-tse': 'hardware',
  'android-zahlungen-sumup': 'hardware',
  'android-einstellungen-sync': 'pos-android',
  'windows-server-installation': 'server',
  'verwaltung-artikel-katalog': 'backoffice',
  'verwaltung-lager-einkauf': 'backoffice',
  'verwaltung-verkauf-kunden': 'backoffice',
  'verwaltung-einstellungen-ki': 'backoffice',
  'fehlerbehebung-faq': 'general',
}

export interface DocsArticleProps {
  page: DocPage
  category: DocCategory
  prev?: DocPage
  next?: DocPage
  isLightboxOpen: boolean
  onOpenLightbox: (items: LightboxItem[], startIndex: number, fromHash?: boolean) => void
  onCloseLightbox: (fromHash?: boolean) => void
}

export interface DocsArticleState {
  preferredDevice: 'phone' | 'tab-small' | 'tab-big'
  preferredOrientation: 'landscape' | 'portrait'
}

export class DocsArticle extends Component<DocsArticleProps, DocsArticleState> {
  private containerRef = createRef<HTMLDivElement>()

  state: DocsArticleState = {
    preferredDevice: 'tab-big',
    preferredOrientation: 'landscape',
  }

  componentDidMount() {
    this.updateAllFigures()
    void this.resolvePosApkLinks()
    this.syncLightboxFromHash()
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', this.handleHashChange)
    }
  }

  componentWillUnmount() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('hashchange', this.handleHashChange)
    }
  }

  componentDidUpdate(prevProps: DocsArticleProps, prevState: DocsArticleState) {
    if (prevProps.page.id !== this.props.page.id) {
      this.updateAllFigures()
      void this.resolvePosApkLinks()
      this.syncLightboxFromHash()
    } else if (
      prevState.preferredDevice !== this.state.preferredDevice ||
      prevState.preferredOrientation !== this.state.preferredOrientation
    ) {
      this.updateAllFigures()
    }
  }

  private collectLightboxEntries(): Array<{ el: HTMLElement; item: LightboxItem }> {
    const root = this.containerRef.current
    if (!root) return []
    const triggers = Array.from(root.querySelectorAll<HTMLElement>('[data-lightbox-src]'))
    return triggers
      .map((el) => ({
        el,
        item: {
          src: el.getAttribute('data-lightbox-src') || '',
          caption: el.getAttribute('data-caption') || '',
          anchor: el.getAttribute('data-lightbox-anchor') || undefined,
        },
      }))
      .filter((entry) => Boolean(entry.item.src))
  }

  private openByAnchor(anchor: string, fromHash: boolean): boolean {
    const entries = this.collectLightboxEntries()
    const idx = entries.findIndex((entry) => entry.item.anchor === anchor)
    if (idx < 0) return false
    const fig = entries[idx].el.closest('figure')
    fig?.scrollIntoView({ block: 'center', behavior: 'auto' })
    this.props.onOpenLightbox(
      entries.map((e) => e.item),
      idx,
      fromHash,
    )
    return true
  }

  private syncLightboxFromHash() {
    if (typeof window === 'undefined') return
    const rawHash = window.location.hash.replace(/^#/, '')
    if (!rawHash) {
      if (this.props.isLightboxOpen) {
        this.props.onCloseLightbox(true)
      }
      return
    }
    let anchor = rawHash
    try {
      anchor = decodeURIComponent(rawHash)
    } catch {
      // keep rawHash
    }
    if (anchor.startsWith('shot-')) {
      const opened = this.openByAnchor(anchor, true)
      if (!opened && this.props.isLightboxOpen) {
        this.props.onCloseLightbox(true)
      }
    } else if (this.props.isLightboxOpen) {
      this.props.onCloseLightbox(true)
    }
  }

  private handleHashChange = () => {
    this.syncLightboxFromHash()
  }

  private async resolvePosApkLinks() {
    const root = this.containerRef.current
    if (!root || typeof window === 'undefined') return
    const links = root.querySelectorAll<HTMLAnchorElement>('a[data-pos-apk-link]')
    if (links.length === 0) return

    const resolved = await resolveLatestAndroidApk()
    if (!this.containerRef.current) return
    const currentLinks =
      this.containerRef.current.querySelectorAll<HTMLAnchorElement>('a[data-pos-apk-link]')
    currentLinks.forEach((a) => {
      a.href = resolved.href
      a.title = resolved.file
    })
  }

  private updateAllFigures() {
    if (!this.containerRef.current) return

    const figures = this.containerRef.current.querySelectorAll<HTMLElement>('[data-figure-container]')
    if (figures.length === 0) return
    const { preferredDevice, preferredOrientation } = this.state

    figures.forEach((fig) => {
      const imgName = fig.getAttribute('data-image-name')
      if (!imgName || imgName.startsWith('.')) return

      const imgEl = fig.querySelector<HTMLImageElement>('.docs-img')
      const imgWrapper = fig.querySelector<HTMLElement>('.docs-img-wrapper')
      const devBtns = fig.querySelectorAll<HTMLButtonElement>('[data-device-btn]')
      const orientBtns = fig.querySelectorAll<HTMLButtonElement>('[data-orient-btn]')

      const folder = `${preferredDevice}-${preferredOrientation}`
      const targetSrc = `/docs/images/${folder}/${imgName}`

      fig.classList.toggle('is-portrait', preferredOrientation === 'portrait')
      fig.classList.toggle('is-landscape', preferredOrientation === 'landscape')

      if (imgEl && imgEl.getAttribute('src') !== targetSrc) {
        imgEl.style.opacity = '0.6'
        imgEl.src = targetSrc
        imgEl.onload = () => {
          imgEl.style.opacity = '1'
        }
      }
      if (imgWrapper) {
        imgWrapper.setAttribute('data-lightbox-src', targetSrc)
      }

      devBtns.forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-device-btn') === preferredDevice)
      })
      orientBtns.forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-orient-btn') === preferredOrientation)
      })
    })
  }

  handleClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement
    if (!target) return

    const devBtn = target.closest<HTMLButtonElement>('[data-device-btn]')
    if (devBtn) {
      e.preventDefault()
      e.stopPropagation()
      const device = devBtn.getAttribute('data-device-btn') as 'phone' | 'tab-small' | 'tab-big' | null
      if (device && device !== this.state.preferredDevice) {
        this.setState({ preferredDevice: device })
      }
      return
    }

    const orientBtn = target.closest<HTMLButtonElement>('[data-orient-btn]')
    if (orientBtn) {
      e.preventDefault()
      e.stopPropagation()
      const orient = orientBtn.getAttribute('data-orient-btn') as 'landscape' | 'portrait' | null
      if (orient && orient !== this.state.preferredOrientation) {
        this.setState({ preferredOrientation: orient })
      }
      return
    }

    const shotAnchorLink = target.closest<HTMLAnchorElement>('[data-shot-anchor-link]')
    if (shotAnchorLink) {
      const anchor = shotAnchorLink.getAttribute('data-shot-anchor-link')
      if (anchor) {
        e.preventDefault()
        this.openByAnchor(anchor, false)
      }
      return
    }

    const lightboxTrigger = target.closest<HTMLElement>('[data-lightbox-src]')
    if (lightboxTrigger && this.containerRef.current) {
      e.preventDefault()
      const entries = this.collectLightboxEntries()
      const clickedIdx = entries.findIndex((entry) => entry.el === lightboxTrigger)
      if (entries.length > 0) {
        this.props.onOpenLightbox(
          entries.map((entry) => entry.item),
          clickedIdx >= 0 ? clickedIdx : 0,
          false,
        )
      }
    }
  }

  render() {
    const { page, category, prev, next } = this.props
    const { html } = renderMarkdown(page.markdown)

    return (
      <main id="docs-content-pane" class="docs-content-pane" ref={this.containerRef} onClick={this.handleClick}>
        <div class="docs-breadcrumbs">
          <Link href="/">
            Quix<Pos />
          </Link>
          <span class="docs-crumb-sep">/</span>
          {page.id === 'uebersicht' ? (
            <span class="docs-crumb-current">Dokumentation</span>
          ) : page.id === category.id ? (
            <>
              <Link href="/docs">Dokumentation</Link>
              <span class="docs-crumb-sep">/</span>
              <span class="docs-crumb-current">{renderPosSmallCaps(category.title)}</span>
            </>
          ) : (
            <>
              <Link href="/docs">Dokumentation</Link>
              <span class="docs-crumb-sep">/</span>
              <Link href={`/docs/${category.id}`}>{renderPosSmallCaps(category.title)}</Link>
              <span class="docs-crumb-sep">/</span>
              <span class="docs-crumb-current">{renderPosSmallCaps(page.title)}</span>
            </>
          )}
        </div>

        <article class="docs-article" dangerouslySetInnerHTML={{ __html: html }} />

        <aside class="docs-bug-banner" aria-label="Bug melden">
          <div class="docs-bug-banner-text">
            <strong>Fehler gefunden oder Problem noch offen?</strong>
            <span>
              Melde Fehler in Quix<Pos /> oder dieser Anleitung direkt im Bug-Tracker und verfolge den Status.
            </span>
          </div>
          <Link
            class="docs-bug-banner-btn"
            href={`/bugs?component=${encodeURIComponent(CATEGORY_BUG_COMPONENT[category.id] || 'general')}&from=${encodeURIComponent(page.id)}`}
          >
            Bug melden →
          </Link>
        </aside>

        <div class="docs-pagination">
          {prev ? (
            <Link href={`/docs/${prev.id}`} class="docs-page-card prev">
              <span class="docs-page-card-dir">← Vorheriges Thema</span>
              <span class="docs-page-card-title">{prev.title}</span>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link href={`/docs/${next.id}`} class="docs-page-card next">
              <span class="docs-page-card-dir">Nächstes Thema →</span>
              <span class="docs-page-card-title">{next.title}</span>
            </Link>
          ) : null}
        </div>
      </main>
    )
  }
}
