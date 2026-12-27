import { hydrate, render } from 'preact'
import { App } from './components/App'
import {
  getLoadedRouteComponent,
  loadRouteComponent,
  prefetchRouteForPath,
  preloadRouteForPath,
} from './routes/registry.client'
import { resolveLegacyHashRedirect } from './routes/routeMap'
import { applyClientMeta, normalizePath } from './seo'

async function mountClient() {
  const container = document.getElementById('app')
  if (!container) return

  let initialPath = window.location.pathname
  const legacyTarget = resolveLegacyHashRedirect(window.location.hash)
  if (legacyTarget) {
    window.history.replaceState({}, '', legacyTarget)
    initialPath = legacyTarget
  }

  await preloadRouteForPath(initialPath)

  const app = (
    <App
      url={initialPath}
      resolveComponent={getLoadedRouteComponent}
      loadComponent={loadRouteComponent}
      onPrefetch={prefetchRouteForPath}
    />
  )

  const normalizedInitial = normalizePath(initialPath)
  const ssrRoute = container.dataset.ssrRoute
  const canHydrate =
    container.hasChildNodes() && (!ssrRoute || normalizePath(ssrRoute) === normalizedInitial)

  if (canHydrate) {
    hydrate(app, container)
  } else {
    render(app, container)
    applyClientMeta(normalizedInitial)
  }
}

void mountClient()
