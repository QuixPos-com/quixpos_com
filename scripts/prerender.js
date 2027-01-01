import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const serverEntry = path.join(distDir, 'server', 'entry-server.js')
const templatePath = path.join(distDir, 'index.html')
const manifestPath = path.join(distDir, '.vite', 'manifest.json')

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeHtmlAttr(value) {
  return escapeHtmlText(value).replace(/"/g, '&quot;')
}

function collectRouteAssets(manifest, entryKey) {
  const jsFiles = new Set()
  const cssFiles = new Set()
  const visited = new Set()

  function visit(key) {
    if (!key || visited.has(key)) return
    visited.add(key)

    const chunk = manifest[key]
    if (!chunk) return

    if (chunk.file && chunk.file.endsWith('.js')) {
      jsFiles.add(`/${chunk.file.replace(/^\/+/, '')}`)
    }
    // Visit static imports first so shared/base CSS precedes route-specific CSS in the cascade.
    if (Array.isArray(chunk.imports)) {
      for (const imp of chunk.imports) {
        visit(imp)
      }
    }
    if (Array.isArray(chunk.css)) {
      for (const cssFile of chunk.css) {
        cssFiles.add(`/${cssFile.replace(/^\/+/, '')}`)
      }
    }
  }

  visit(entryKey)
  return { jsFiles, cssFiles }
}

function buildRouteAssetTags(template, manifest, entryKey) {
  if (!manifest || !entryKey) return ''

  const { jsFiles, cssFiles } = collectRouteAssets(manifest, entryKey)
  const tags = []

  for (const href of jsFiles) {
    if (!template.includes(`href="${href}"`) && !template.includes(`src="${href}"`)) {
      tags.push(`<link rel="modulepreload" crossorigin href="${escapeHtmlAttr(href)}" />`)
    }
  }
  for (const href of cssFiles) {
    if (!template.includes(`href="${href}"`)) {
      tags.push(`<link rel="stylesheet" crossorigin href="${escapeHtmlAttr(href)}" />`)
    }
  }

  return tags.join('\n    ')
}

async function prerender() {
  if (!fs.existsSync(serverEntry)) {
    console.error(`[prerender] Server entry not found at: ${serverEntry}`)
    process.exit(1)
  }

  if (!fs.existsSync(templatePath)) {
    console.error(`[prerender] HTML template not found at: ${templatePath}`)
    process.exit(1)
  }

  const template = fs.readFileSync(templatePath, 'utf-8')
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    : null

  const { render, getRoutes, resolveRouteEntry, setBlogSsgData } = await import(pathToFileURL(serverEntry).href)

  // Fetch published blog posts from backend API for SSG prerendering (graceful fallback if unreachable)
  const blogApiBase = (process.env.BLOG_SSG_API_URL || process.env.API_PROXY_TARGET || 'http://127.0.0.1:4300').replace(/\/+$/, '')
  const blogRoutes = []
  try {
    const listRes = await fetch(`${blogApiBase}/api/blog`, { signal: AbortSignal.timeout(4000) })
    if (listRes.ok) {
      const listJson = await listRes.json()
      const posts = Array.isArray(listJson?.posts) ? listJson.posts : []
      const seriesList = Array.isArray(listJson?.seriesList) ? listJson.seriesList : []
      const postsBySlug = {}
      const seriesByPostSlug = {}
      for (const summary of posts) {
        if (!summary?.slug) continue
        try {
          const detailRes = await fetch(`${blogApiBase}/api/blog/${encodeURIComponent(summary.slug)}`, {
            signal: AbortSignal.timeout(4000),
          })
          if (detailRes.ok) {
            const detailJson = await detailRes.json()
            if (detailJson?.post) {
              const key = String(detailJson.post.slug).toLowerCase()
              postsBySlug[key] = detailJson.post
              seriesByPostSlug[key] = detailJson.series ?? null
              blogRoutes.push(`/blog/${detailJson.post.slug}`)
            }
          }
        } catch (err) {
          console.warn(`[prerender] Skipped blog post ${summary.slug}:`, err?.message || err)
        }
      }
      for (const s of seriesList) {
        if (s?.slug) {
          blogRoutes.push(`/blog/series/${s.slug}`)
        }
      }
      if (typeof setBlogSsgData === 'function') {
        setBlogSsgData({ posts, seriesList, postsBySlug, seriesByPostSlug })
      }
      console.log(
        `[prerender] Loaded ${posts.length} published blog post(s) and ${seriesList.length} series for SSG from ${blogApiBase}`,
      )
    }
  } catch (err) {
    console.warn(`[prerender] Blog API unreachable at ${blogApiBase}; prerendering /blog shell only (${err?.message || err})`)
  }

  const baseRoutes = typeof getRoutes === 'function' ? getRoutes() : ['/', '/docs']
  const routes = [...baseRoutes, ...blogRoutes]
  console.log(`[prerender] Prerendering ${routes.length} routes...`)

  for (const route of routes) {
    const { html, title, description, headTags, normalizedRoute, ssgDataScript } = render(route)
    const entryKey = typeof resolveRouteEntry === 'function' ? resolveRouteEntry(route) : null
    const routeAssetTags = buildRouteAssetTags(template, manifest, entryKey)

    let pageHtml = template.replace(
      /<div id="app"><!--ssr-outlet--><\/div>/,
      () => `<div id="app" data-ssr-route="${escapeHtmlAttr(normalizedRoute || route)}">${html}</div>`,
    )

    if (ssgDataScript) {
      pageHtml = pageHtml.replace(/<\/body>/i, () => `    ${ssgDataScript}\n  </body>`)
    }

    if (title) {
      pageHtml = pageHtml.replace(/<title>.*?<\/title>/, () => `<title>${escapeHtmlText(title)}</title>`)
    }
    if (description) {
      pageHtml = pageHtml.replace(
        /<meta\s+name=["']description["']\s+content=["'][\s\S]*?["']\s*\/?>/i,
        () => `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
      )
    }
    if (headTags) {
      pageHtml = pageHtml.replace(/<\/title>/i, () => `</title>\n    ${headTags}`)
    }
    if (routeAssetTags) {
      pageHtml = pageHtml.replace(/\s*<\/head>/i, () => `\n    ${routeAssetTags}\n  </head>`)
    }

    let filePath
    if (route === '/') {
      filePath = path.join(distDir, 'index.html')
    } else {
      const cleanRoute = route.replace(/^\/+/, '').replace(/\/+$/, '')
      filePath = path.join(distDir, cleanRoute, 'index.html')
    }

    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, pageHtml, 'utf-8')
    console.log(`[prerender] ✓ ${route} -> ${path.relative(rootDir, filePath)}`)
  }

  // Clean up server build folder and Vite manifest
  const serverDir = path.join(distDir, 'server')
  if (fs.existsSync(serverDir)) {
    fs.rmSync(serverDir, { recursive: true, force: true })
  }
  const viteMetaDir = path.join(distDir, '.vite')
  if (fs.existsSync(viteMetaDir)) {
    fs.rmSync(viteMetaDir, { recursive: true, force: true })
  }

  console.log(`[prerender] Successfully prerendered ${routes.length} routes with SSR HTML!`)
}

prerender().catch((err) => {
  console.error('[prerender] Error during prerendering:', err)
  process.exit(1)
})
