import renderToString from 'preact-render-to-string'
import { getServerBlogSsgPayloadForRoute, setBlogSsgData } from './blogSsgData'
import { App } from './components/App'
import { findPageById, getAllPages } from './docs/docs-data'
import docsSeoManifest from './docs/docs-seo.generated.json'
import { getServerRouteComponent } from './routes/registry.server'
import { resolveRouteEntry } from './routes/routeMap'
import { HERO_VIDEOS } from './videos'
import {
  buildHeadTags,
  getPageMeta,
  normalizePath,
  registerDocMetaLookup,
  registerDocsSeoManifest,
  type GeneratedDocSeoRecord,
} from './seo'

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

export { resolveRouteEntry, setBlogSsgData }

export interface RenderResult {
  html: string
  title: string
  description: string
  headTags: string
  normalizedRoute: string
  ssgDataScript?: string
}

export function getRoutes(): string[] {
  const pages = getAllPages()
  const routes = [
    '/',
    ...HERO_VIDEOS.map((v) => v.route),
    '/preise',
    '/blog',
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
  const blogPayload = getServerBlogSsgPayloadForRoute(cleanUrl)
  const ssgDataScript = blogPayload
    ? `<script id="__BLOG_SSG_DATA__" type="application/json">${JSON.stringify(blogPayload).replace(/</g, '\\u003c')}</script>`
    : undefined

  return {
    html,
    title: meta.title,
    description: meta.description,
    headTags: buildHeadTags(meta),
    normalizedRoute: cleanUrl,
    ssgDataScript,
  }
}
