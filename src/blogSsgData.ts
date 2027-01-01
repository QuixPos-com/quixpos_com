import type { BlogPost, BlogPostSummary, BlogSeriesContext, BlogSeriesSummary } from './api'

export interface BlogSsgPayload {
  posts?: BlogPostSummary[] | null
  seriesList?: BlogSeriesSummary[] | null
  post?: BlogPost | null
  series?: BlogSeriesContext | null
  seriesSlug?: string | null
  seriesTitle?: string | null
  seriesPosts?: BlogPostSummary[] | null
}

let serverPosts: BlogPostSummary[] | null = null
let serverSeriesList: BlogSeriesSummary[] = []
let serverPostsBySlug: Record<string, BlogPost> = {}
let serverSeriesContextByPostSlug: Record<string, BlogSeriesContext | null> = {}
let serverSeriesPagesBySlug: Record<
  string,
  { slug: string; title: string; posts: BlogPostSummary[] }
> = {}
let clientHydratedPayload: BlogSsgPayload | null | undefined

export function setBlogSsgData(data: {
  posts: BlogPostSummary[]
  seriesList?: BlogSeriesSummary[]
  postsBySlug: Record<string, BlogPost>
  seriesByPostSlug?: Record<string, BlogSeriesContext | null>
}): void {
  serverPosts = data.posts
  serverSeriesList = data.seriesList ?? []
  serverPostsBySlug = data.postsBySlug
  serverSeriesContextByPostSlug = data.seriesByPostSlug ?? {}

  const pages: Record<string, { slug: string; title: string; posts: BlogPostSummary[] }> = {}
  for (const p of data.posts) {
    if (!p.seriesSlug) continue
    const key = p.seriesSlug.toLowerCase()
    if (!pages[key]) {
      pages[key] = {
        slug: p.seriesSlug,
        title: p.seriesTitle || p.seriesSlug,
        posts: [],
      }
    }
    pages[key].posts.push(p)
  }
  for (const entry of Object.values(pages)) {
    entry.posts.sort((a, b) => {
      const ao = a.seriesOrder ?? 999999
      const bo = b.seriesOrder ?? 999999
      if (ao !== bo) return ao - bo
      return String(a.publishedAt || a.createdAt).localeCompare(String(b.publishedAt || b.createdAt))
    })
  }
  serverSeriesPagesBySlug = pages
}

function readClientSsgPayload(): BlogSsgPayload | null {
  if (typeof document === 'undefined') return null
  if (clientHydratedPayload !== undefined) return clientHydratedPayload
  const el = document.getElementById('__BLOG_SSG_DATA__')
  if (!el?.textContent) {
    clientHydratedPayload = null
    return null
  }
  try {
    clientHydratedPayload = JSON.parse(el.textContent) as BlogSsgPayload
  } catch {
    clientHydratedPayload = null
  }
  return clientHydratedPayload
}

export function getSsgBlogPosts(): BlogPostSummary[] | null {
  if (typeof document === 'undefined') {
    return serverPosts
  }
  const payload = readClientSsgPayload()
  return Array.isArray(payload?.posts) ? payload.posts : null
}

export function getSsgBlogSeriesList(): BlogSeriesSummary[] {
  if (typeof document === 'undefined') {
    return serverSeriesList
  }
  const payload = readClientSsgPayload()
  return Array.isArray(payload?.seriesList) ? payload.seriesList : []
}

export function getSsgBlogPost(slug: string): BlogPost | null {
  const norm = slug.trim().toLowerCase()
  if (!norm) return null
  if (typeof document === 'undefined') {
    return serverPostsBySlug[norm] ?? null
  }
  const payload = readClientSsgPayload()
  if (payload?.post && payload.post.slug.toLowerCase() === norm) {
    return payload.post
  }
  return null
}

export function getSsgBlogPostSeries(slug: string): BlogSeriesContext | null {
  const norm = slug.trim().toLowerCase()
  if (!norm) return null
  if (typeof document === 'undefined') {
    return serverSeriesContextByPostSlug[norm] ?? null
  }
  const payload = readClientSsgPayload()
  if (payload?.post && payload.post.slug.toLowerCase() === norm) {
    return payload.series ?? null
  }
  return null
}

export function getSsgBlogSeriesPage(
  seriesSlug: string,
): { slug: string; title: string; posts: BlogPostSummary[] } | null {
  const norm = seriesSlug.trim().toLowerCase()
  if (!norm) return null
  if (typeof document === 'undefined') {
    return serverSeriesPagesBySlug[norm] ?? null
  }
  const payload = readClientSsgPayload()
  if (payload?.seriesSlug && payload.seriesSlug.toLowerCase() === norm && Array.isArray(payload.seriesPosts)) {
    return {
      slug: payload.seriesSlug,
      title: payload.seriesTitle || payload.seriesSlug,
      posts: payload.seriesPosts,
    }
  }
  return null
}

export function getServerBlogSsgPayloadForRoute(cleanPath: string): BlogSsgPayload | null {
  if (cleanPath === '/blog' && serverPosts) {
    return { posts: serverPosts, seriesList: serverSeriesList }
  }
  if (cleanPath.startsWith('/blog/series/')) {
    const rawSlug = cleanPath.slice('/blog/series/'.length).split('/')[0]
    let slug = rawSlug
    try {
      slug = decodeURIComponent(rawSlug)
    } catch {
      /* keep raw */
    }
    const page = serverSeriesPagesBySlug[slug.toLowerCase()]
    if (page) {
      return {
        seriesSlug: page.slug,
        seriesTitle: page.title,
        seriesPosts: page.posts,
        seriesList: serverSeriesList,
      }
    }
    return null
  }
  if (cleanPath.startsWith('/blog/') && cleanPath !== '/blog/new' && !cleanPath.endsWith('/edit')) {
    const rawSlug = cleanPath.slice('/blog/'.length).split('/')[0]
    let slug = rawSlug
    try {
      slug = decodeURIComponent(rawSlug)
    } catch {
      /* keep raw */
    }
    const key = slug.toLowerCase()
    const post = serverPostsBySlug[key]
    if (post) {
      return { post, series: serverSeriesContextByPostSlug[key] ?? null }
    }
  }
  return null
}
