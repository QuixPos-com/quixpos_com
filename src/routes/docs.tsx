import { Component } from 'preact'
import { DOC_CATEGORIES, findPageById, getAllPages } from '../docs/docs-data'
import { Pos } from '../components/PosText'
import { Link } from '../components/Router'
import type { RouteParams } from '../components/Router'
import { DocsSidebar } from '../components/DocsSidebar'
import { DocsArticle } from '../components/DocsArticle'
import { DocsLightbox, type LightboxItem } from '../components/DocsLightbox'
import docsSeoManifest from '../docs/docs-seo.generated.json'
import {
  registerDocMetaLookup,
  registerDocsSeoManifest,
  type GeneratedDocSeoRecord,
} from '../seo'
import '../docs/docs.css'

registerDocsSeoManifest(docsSeoManifest.pages as Record<string, GeneratedDocSeoRecord>)

registerDocMetaLookup((pageId) => {
  const match = findPageById(pageId)
  if (!match) return null
  return {
    id: match.page.id,
    title: match.page.title,
    description: match.page.description,
    categoryTitle: match.category.title,
  }
})

export interface DocsRouteProps {
  params?: RouteParams
  currentPath?: string
}

export interface DocsRouteState {
  searchQuery: string
  collapsedCategories: Set<string>
  isMobileSidebarOpen: boolean
  lightboxItems: LightboxItem[]
  lightboxIndex: number | null
}

function buildInitialCollapsed(activePageId: string): Set<string> {
  const match = findPageById(activePageId)
  const activeCatId = match?.category.id ?? DOC_CATEGORIES[0]?.id
  const collapsed = new Set<string>()
  for (const cat of DOC_CATEGORIES) {
    if (cat.id !== activeCatId) {
      collapsed.add(cat.id)
    }
  }
  return collapsed
}

export class DocsRoute extends Component<DocsRouteProps, DocsRouteState> {
  constructor(props: DocsRouteProps) {
    super(props)
    const allPages = getAllPages()
    const defaultPageId = allPages.length > 0 ? allPages[0].id : 'uebersicht'
    const activePageId = props.params?.pageId || defaultPageId
    const initialSearch =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('q')?.trim() || ''
        : ''
    this.state = {
      searchQuery: initialSearch,
      collapsedCategories: buildInitialCollapsed(activePageId),
      isMobileSidebarOpen: false,
      lightboxItems: [],
      lightboxIndex: null,
    }
  }

  componentDidUpdate(prevProps: DocsRouteProps) {
    const prevId = prevProps.params?.pageId
    const nextId = this.props.params?.pageId
    if (prevId !== nextId) {
      const allPages = getAllPages()
      const activeId = nextId || (allPages.length > 0 ? allPages[0].id : 'uebersicht')
      const match = findPageById(activeId)
      const hasShotHash =
        typeof window !== 'undefined' && window.location.hash.startsWith('#shot-')
      this.setState((prev) => {
        const nextSet = new Set(prev.collapsedCategories)
        if (match && nextSet.has(match.category.id)) {
          nextSet.delete(match.category.id)
        }
        return {
          collapsedCategories: nextSet,
          ...(hasShotHash ? {} : { lightboxIndex: null }),
        }
      })
    }
  }

  handleSearchChange = (query: string) => {
    this.setState({ searchQuery: query })
  }

  handleToggleCategory = (catId: string) => {
    this.setState((prev) => {
      const nextSet = new Set(prev.collapsedCategories)
      if (nextSet.has(catId)) {
        nextSet.delete(catId)
      } else {
        nextSet.add(catId)
      }
      return { collapsedCategories: nextSet }
    })
  }

  handleToggleMobileSidebar = () => {
    this.setState((prev) => ({ isMobileSidebarOpen: !prev.isMobileSidebarOpen }))
  }

  handleCloseMobileSidebar = () => {
    this.setState({ isMobileSidebarOpen: false })
  }

  private syncUrlShotHash(anchor: string | null) {
    if (typeof window === 'undefined') return
    const base = `${window.location.pathname}${window.location.search}`
    if (anchor) {
      const targetHash = `#${anchor}`
      if (window.location.hash !== targetHash) {
        window.history.replaceState(window.history.state, '', `${base}${targetHash}`)
      }
    } else if (window.location.hash.startsWith('#shot-')) {
      window.history.replaceState(window.history.state, '', base)
    }
  }

  handleOpenLightbox = (items: LightboxItem[], startIndex: number, fromHash = false) => {
    this.setState({ lightboxItems: items, lightboxIndex: startIndex })
    if (!fromHash) {
      this.syncUrlShotHash(items[startIndex]?.anchor || null)
    }
  }

  handleChangeLightboxIndex = (nextIndex: number) => {
    this.setState({ lightboxIndex: nextIndex })
    this.syncUrlShotHash(this.state.lightboxItems[nextIndex]?.anchor || null)
  }

  handleCloseLightbox = (fromHash = false) => {
    this.setState({ lightboxIndex: null })
    if (!fromHash) {
      this.syncUrlShotHash(null)
    }
  }

  render() {
    const { params } = this.props
    const {
      searchQuery,
      collapsedCategories,
      isMobileSidebarOpen,
      lightboxItems,
      lightboxIndex,
    } = this.state

    const allPages = getAllPages()
    const defaultPageId = allPages.length > 0 ? allPages[0].id : 'uebersicht'
    const activePageId = params?.pageId || defaultPageId

    const match = findPageById(activePageId)

    return (
      <div id="docs-view" class="docs-view">
        <div class="atmosphere" aria-hidden="true" />
        <header class="docs-header">
          <div class="docs-header-left">
            <button
              id="docs-sidebar-toggle"
              class="docs-sidebar-toggle"
              aria-label="Menü öffnen"
              onClick={this.handleToggleMobileSidebar}
            >
              ☰
            </button>
            <Link class="docs-logo" href="/docs">
              <img
                class="logo-mark"
                src="/quixpos-logo-chromatic.svg"
                alt=""
                width="28"
                height="28"
                aria-hidden="true"
              />
              <span>
                Quix<Pos />
              </span>
              <span class="docs-badge-sub">Docs</span>
            </Link>
          </div>
          <div class="docs-header-right">
            <Link class="docs-header-bugs" href="/blog">
              Blog
            </Link>
            <Link class="docs-header-bugs" href="/bugs">
              Bug melden
            </Link>
            <Link class="docs-back-btn" href="/">
              ← Startseite
            </Link>
            <a
              class="docs-header-cta"
              href="https://posdemo.quixpos.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                Demo <Pos /> ↗
              </span>
            </a>
          </div>
        </header>

        <div class="docs-layout">
          <div
            id="docs-sidebar-backdrop"
            class={`docs-sidebar-backdrop ${isMobileSidebarOpen ? 'active' : ''}`}
            onClick={this.handleCloseMobileSidebar}
          />

          <DocsSidebar
            categories={DOC_CATEGORIES}
            activePageId={activePageId}
            searchQuery={searchQuery}
            collapsedCategories={collapsedCategories}
            isOpen={isMobileSidebarOpen}
            onSearchChange={this.handleSearchChange}
            onToggleCategory={this.handleToggleCategory}
            onSelectPage={this.handleCloseMobileSidebar}
          />

          {match ? (
            <DocsArticle
              page={match.page}
              category={match.category}
              prev={match.prev}
              next={match.next}
              isLightboxOpen={lightboxIndex !== null}
              onOpenLightbox={this.handleOpenLightbox}
              onCloseLightbox={this.handleCloseLightbox}
            />
          ) : (
            <main id="docs-content-pane" class="docs-content-pane">
              <div
                class="docs-not-found"
                style={{ textAlign: 'center', padding: '4rem 1rem' }}
              >
                <h1>Seite nicht gefunden</h1>
                <p>Die angeforderte Dokumentationsseite konnte nicht gefunden werden.</p>
                <Link
                  href="/docs"
                  class="docs-back-btn"
                  style={{ display: 'inline-block', marginTop: '1.5rem' }}
                >
                  ← Zurück zur Übersicht
                </Link>
              </div>
            </main>
          )}
        </div>

        <DocsLightbox
          items={lightboxItems}
          activeIndex={lightboxIndex}
          onChangeIndex={this.handleChangeLightboxIndex}
          onClose={this.handleCloseLightbox}
        />
      </div>
    )
  }
}

export default DocsRoute
