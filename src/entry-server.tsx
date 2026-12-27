import renderToString from 'preact-render-to-string'
import { App } from './components/App'
import { findPageById, getAllPages } from './docs/docs-data'
import { getServerRouteComponent } from './routes/registry.server'
import { resolveRouteEntry } from './routes/routeMap'
import { buildHeadTags, getPageMeta, normalizePath, registerDocMetaLookup } from './seo'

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

export { resolveRouteEntry }

export interface RenderResult {
  html: string
  title: string
  description: string
  headTags: string
  normalizedRoute: string
}

export function getRoutes(): string[] {
  const pages = getAllPages()
  const routes = [
    '/',
    '/preise',
    '/bugs',
    '/docs',
    '/3d',
    '/3d_rec',
    '/account',
    '/oauth/authorize',
    '/privacypolicy',
    '/terms',
  ]
  for (const p of pages) {
    routes.push(`/docs/${p.id}`)
  }
  return routes
}

export function render(url: string): RenderResult {
  const cleanUrl = normalizePath(url)
  const html = renderToString(<App url={cleanUrl} resolveComponent={getServerRouteComponent} />)
  const meta = getPageMeta(cleanUrl)

  return {
    html,
    title: meta.title,
    description: meta.description,
    headTags: buildHeadTags(meta),
    normalizedRoute: cleanUrl,
  }
}
