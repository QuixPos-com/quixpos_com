import { Component, createContext, toChildArray } from 'preact'
import type { ComponentChildren, VNode } from 'preact'
import { useContext } from 'preact/hooks'
import {
  matchPath,
  resolveLegacyHashRedirect,
  resolveRouteId,
  stripQueryAndHash,
  type RouteComponent,
  type RouteId,
  type RouteParams,
} from '../routes/routeMap'
import { applyClientMeta } from '../seo'

export { matchPath }
export type { RouteParams }

export interface RouterProps {
  url?: string
  children: ComponentChildren
  onChange?: (path: string) => void
  resolveComponent?: (id: RouteId) => RouteComponent | undefined
  loadComponent?: (id: RouteId) => Promise<RouteComponent>
  onPrefetch?: (path: string) => void
}

export interface RouterState {
  currentPath: string
}

export const RouterPathContext = createContext<string>('/')

export function useCurrentPath(): string {
  return useContext(RouterPathContext)
}

let activeRouterInstance: Router | null = null

export function navigate(to: string, replace = false, scrollToTop = false) {
  if (typeof window === 'undefined') return

  const prevPath = stripQueryAndHash(window.location.pathname)
  const prevHash = window.location.hash

  if (replace) {
    window.history.replaceState({}, '', to)
  } else {
    window.history.pushState({}, '', to)
  }

  const nextPath = stripQueryAndHash(window.location.pathname)
  const nextHash = window.location.hash

  if (activeRouterInstance) {
    activeRouterInstance.handlePathChange(to, scrollToTop)
  }

  if (prevPath === nextPath && prevHash !== nextHash) {
    window.dispatchEvent(new Event('hashchange'))
  }
}

function getInternalHref(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute('href')
  if (!href) return null
  if (
    anchor.hasAttribute('download') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('//') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#') ||
    anchor.getAttribute('target') === '_blank'
  ) {
    return null
  }
  return href
}

export class Router extends Component<RouterProps, RouterState> {
  private navSeq = 0

  constructor(props: RouterProps) {
    super(props)
    const initialPath = props.url || (typeof window !== 'undefined' ? window.location.pathname : '/')
    this.state = {
      currentPath: stripQueryAndHash(initialPath),
    }
  }

  componentDidMount() {
    activeRouterInstance = this

    if (typeof window !== 'undefined') {
      const legacyTarget = resolveLegacyHashRedirect(window.location.hash)
      if (legacyTarget) {
        window.history.replaceState({}, '', legacyTarget)
        this.handlePathChange(legacyTarget)
      }

      window.addEventListener('popstate', this.onPopState)
      document.addEventListener('click', this.onGlobalClick)
      if (this.props.onPrefetch) {
        document.addEventListener('pointerover', this.onGlobalPrefetch)
        document.addEventListener('focusin', this.onGlobalPrefetch)
      }
    }
  }

  componentWillUnmount() {
    this.navSeq += 1
    if (activeRouterInstance === this) {
      activeRouterInstance = null
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('popstate', this.onPopState)
      document.removeEventListener('click', this.onGlobalClick)
      document.removeEventListener('pointerover', this.onGlobalPrefetch)
      document.removeEventListener('focusin', this.onGlobalPrefetch)
    }
  }

  onPopState = () => {
    this.handlePathChange(window.location.pathname, false)
  }

  onGlobalPrefetch = (e: Event) => {
    const target = (e.target as HTMLElement | null)?.closest('a')
    if (!target) return
    const href = getInternalHref(target)
    if (href) {
      this.props.onPrefetch?.(href)
    }
  }

  onGlobalClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) {
      return
    }

    const target = (e.target as HTMLElement | null)?.closest('a')
    if (!target) return

    const href = getInternalHref(target)
    if (!href) return

    e.preventDefault()
    navigate(href, false, true)
  }

  private commitPath(cleanPath: string, scrollToTop: boolean) {
    this.setState({ currentPath: cleanPath }, () => {
      applyClientMeta(cleanPath)
      if (scrollToTop && typeof window !== 'undefined' && !window.location.hash) {
        window.scrollTo(0, 0)
      }
      if (this.props.onChange) {
        this.props.onChange(cleanPath)
      }
    })
  }

  handlePathChange(path: string, scrollToTop = false) {
    const cleanPath = stripQueryAndHash(path)
    const seq = ++this.navSeq
    const routeId = resolveRouteId(cleanPath)

    const { resolveComponent, loadComponent } = this.props
    if (resolveComponent && loadComponent && !resolveComponent(routeId)) {
      void loadComponent(routeId)
        .then(() => {
          if (seq !== this.navSeq) return
          this.commitPath(cleanPath, scrollToTop)
        })
        .catch(() => {
          if (seq !== this.navSeq) return
          if (typeof window !== 'undefined') {
            window.location.assign(path)
          }
        })
      return
    }

    this.commitPath(cleanPath, scrollToTop)
  }

  render() {
    const { children, resolveComponent } = this.props
    const { currentPath } = this.state

    const childList = toChildArray(children) as VNode<RouteProps>[]

    for (const child of childList) {
      if (!child || !child.props) continue
      const { path } = child.props
      if (!path) continue

      const match = matchPath(path, currentPath)
      if (match.matches) {
        const Comp =
          child.props.component ??
          (child.props.routeId && resolveComponent ? resolveComponent(child.props.routeId) : undefined)
        return (
          <RouterPathContext.Provider value={currentPath}>
            <RouteWrapper
              child={child}
              component={Comp}
              params={match.params}
              currentPath={currentPath}
            />
          </RouterPathContext.Provider>
        )
      }
    }

    return null
  }
}

interface RouteWrapperProps {
  child: VNode<RouteProps>
  component?: RouteComponent
  params: RouteParams
  currentPath: string
}

class RouteWrapper extends Component<RouteWrapperProps> {
  render() {
    const { child, component: Comp, params, currentPath } = this.props
    if (Comp) {
      return <Comp params={params} currentPath={currentPath} />
    }
    return child.props.children as VNode<unknown> | null
  }
}

export interface RouteProps {
  path: string
  routeId?: RouteId
  component?: RouteComponent
  children?: ComponentChildren
}

export class Route extends Component<RouteProps> {
  render() {
    return this.props.children || null
  }
}

export interface LinkProps {
  href: string
  class?: string
  className?: string
  style?: any
  activeClassName?: string
  children?: ComponentChildren
  title?: string
  'aria-label'?: string
  'aria-current'?: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false' | undefined
  target?: string
  rel?: string
  onClick?: (e: MouseEvent) => void
}

export class Link extends Component<LinkProps> {
  handleClick = (e: MouseEvent) => {
    if (this.props.onClick) {
      this.props.onClick(e)
    }
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) {
      return
    }
    const { href, target } = this.props
    if (
      target === '_blank' ||
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('//') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#')
    ) {
      return
    }
    e.preventDefault()
    navigate(href, false, true)
  }

  render() {
    const {
      href,
      class: cls,
      className,
      style,
      children,
      title,
      'aria-label': ariaLabel,
      'aria-current': ariaCurrent,
      target,
      rel,
    } = this.props
    return (
      <a
        href={href}
        class={cls || className}
        className={className || cls}
        style={style}
        title={title}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        target={target}
        rel={rel}
        onClick={this.handleClick}
      >
        {children}
      </a>
    )
  }
}
