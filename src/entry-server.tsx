import renderToString from 'preact-render-to-string'
import { App } from './components/App'
import { getAllPages } from './docs/docs-data'
import { buildHeadTags, getPageMeta, normalizePath } from './seo'

export interface RenderResult {
  html: string
  title: string
  description: string
  headTags: string
}

export function getRoutes(): string[] {
  const pages = getAllPages()
  const routes = [
    '/',
    '/preise',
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
  const html = renderToString(<App url={cleanUrl} />)
  const meta = getPageMeta(cleanUrl)

  return {
    html,
    title: meta.title,
    description: meta.description,
    headTags: buildHeadTags(meta),
  }
}
