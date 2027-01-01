import { resolveRouteId, type RouteComponent, type RouteId } from './routeMap'

const routeLoaders: Record<RouteId, () => Promise<{ default: RouteComponent }>> = {
  index: () => import('./index'),
  preise: () => import('./preise'),
  blog: () => import('./blog'),
  bugs: () => import('./bugs'),
  docs: () => import('./docs'),
  '3d': () => import('./3d'),
  '3d_rec': () => import('./3d_rec'),
  account: () => import('./account'),
  'oauth-authorize': () => import('./oauth-authorize'),
  privacypolicy: () => import('./privacypolicy'),
  terms: () => import('./terms'),
}

const SKIP_HOVER_PREFETCH: ReadonlySet<RouteId> = new Set(['3d', '3d_rec'])

const loadedRoutes = new Map<RouteId, RouteComponent>()
const pendingLoads = new Map<RouteId, Promise<RouteComponent>>()

export function getLoadedRouteComponent(id: RouteId): RouteComponent | undefined {
  return loadedRoutes.get(id)
}

export function loadRouteComponent(id: RouteId): Promise<RouteComponent> {
  const cached = loadedRoutes.get(id)
  if (cached) {
    return Promise.resolve(cached)
  }

  const inflight = pendingLoads.get(id)
  if (inflight) {
    return inflight
  }

  const promise = routeLoaders[id]()
    .then((mod) => {
      const comp = mod.default
      loadedRoutes.set(id, comp)
      pendingLoads.delete(id)
      return comp
    })
    .catch((err) => {
      pendingLoads.delete(id)
      throw err
    })

  pendingLoads.set(id, promise)
  return promise
}

export function preloadRouteForPath(pathname: string): Promise<RouteComponent> {
  return loadRouteComponent(resolveRouteId(pathname))
}

export function prefetchRouteForPath(pathname: string): void {
  const id = resolveRouteId(pathname)
  if (SKIP_HOVER_PREFETCH.has(id) || loadedRoutes.has(id) || pendingLoads.has(id)) {
    return
  }
  void loadRouteComponent(id).catch(() => {
    // Ignore speculative prefetch errors; explicit navigation handles retries/fallback.
  })
}
