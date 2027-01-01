import type { ComponentType } from 'preact'

export interface RouteParams {
  [key: string]: string
}

export interface RouteComponentProps {
  params?: RouteParams
  currentPath?: string
}

export type RouteComponent = ComponentType<RouteComponentProps>

export type RouteId =
  | 'index'
  | 'preise'
  | 'blog'
  | 'bugs'
  | 'docs'
  | '3d'
  | '3d_rec'
  | 'account'
  | 'oauth-authorize'
  | 'privacypolicy'
  | 'terms'

export interface RouteDefinition {
  path: string
  id: RouteId
}

export const ROUTE_DEFINITIONS: readonly RouteDefinition[] = [
  { path: '/', id: 'index' },
  { path: '/video/:videoId', id: 'index' },
  { path: '/videos/:videoId', id: 'index' },
  { path: '/preise', id: 'preise' },
  { path: '/pricing', id: 'preise' },
  { path: '/blog', id: 'blog' },
  { path: '/blog/new', id: 'blog' },
  { path: '/blog/series/:seriesSlug', id: 'blog' },
  { path: '/blog/:slug/edit', id: 'blog' },
  { path: '/blog/:slug', id: 'blog' },
  { path: '/bugs', id: 'bugs' },
  { path: '/bug', id: 'bugs' },
  { path: '/docs', id: 'docs' },
  { path: '/docs/:pageId', id: 'docs' },
  { path: '/3d', id: '3d' },
  { path: '/3d_rec', id: '3d_rec' },
  { path: '/account', id: 'account' },
  { path: '/oauth/authorize', id: 'oauth-authorize' },
  { path: '/privacypolicy', id: 'privacypolicy' },
  { path: '/terms', id: 'terms' },
  { path: '*', id: 'index' },
]

export const ROUTE_ENTRY_FILES: Record<RouteId, string> = {
  index: 'src/routes/index.tsx',
  preise: 'src/routes/preise.tsx',
  blog: 'src/routes/blog.tsx',
  bugs: 'src/routes/bugs.tsx',
  docs: 'src/routes/docs.tsx',
  '3d': 'src/routes/3d.tsx',
  '3d_rec': 'src/routes/3d_rec.tsx',
  account: 'src/routes/account.tsx',
  'oauth-authorize': 'src/routes/oauth-authorize.tsx',
  privacypolicy: 'src/routes/privacypolicy.tsx',
  terms: 'src/routes/terms.tsx',
}

export function stripQueryAndHash(url: string): string {
  return url.split('?')[0].split('#')[0] || '/'
}

export function matchPath(pattern: string, path: string): { matches: boolean; params: RouteParams } {
  const normPattern = pattern === '/' ? '/' : pattern.replace(/\/+$/, '')
  const normPath = path === '/' ? '/' : path.replace(/\/+$/, '')

  if (normPattern === '*' || normPattern === normPath) {
    return { matches: true, params: {} }
  }

  const patternParts = normPattern.split('/')
  const pathParts = normPath.split('/')

  if (patternParts.length !== pathParts.length) {
    return { matches: false, params: {} }
  }

  const params: RouteParams = {}
  for (let i = 0; i < patternParts.length; i++) {
    const pPart = patternParts[i]
    const uPart = pathParts[i]

    if (pPart.startsWith(':')) {
      params[pPart.slice(1)] = decodeURIComponent(uPart)
    } else if (pPart !== uPart) {
      return { matches: false, params: {} }
    }
  }

  return { matches: true, params }
}

export function resolveRouteId(url: string): RouteId {
  const cleanPath = stripQueryAndHash(url)
  for (const def of ROUTE_DEFINITIONS) {
    if (matchPath(def.path, cleanPath).matches) {
      return def.id
    }
  }
  return 'index'
}

export function resolveRouteEntry(url: string): string {
  return ROUTE_ENTRY_FILES[resolveRouteId(url)]
}

export function resolveLegacyHashRedirect(hash: string): string | null {
  if (hash.startsWith('#docs/') || hash.startsWith('#dokumentation/')) {
    const sub = hash.replace(/^#(docs|dokumentation)\/?/, '')
    return sub ? `/docs/${sub}` : '/docs'
  }
  if (hash === '#docs' || hash === '#dokumentation') {
    return '/docs'
  }
  return null
}
