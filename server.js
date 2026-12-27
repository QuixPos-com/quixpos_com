import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import https from 'node:https'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const API_TARGET = new URL(process.env.API_PROXY_TARGET || 'http://localhost:4300')

const escapeHtmlText = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeHtmlAttr = (value) => escapeHtmlText(value).replace(/"/g, '&quot;')

async function startServer() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
  })

  const server = http.createServer((req, res) => {
    const url = req.url || '/'

    // Same-origin proxy for live POS Android APK candidate manifest (avoids cross-origin CORS issues)
    if (url === '/pos-apk-manifest.json' || url.startsWith('/pos-apk-manifest.json?')) {
      const localManifest = path.resolve(__dirname, '../posdemo_quixpos_com/dist/candidate/android-apk.json')
      const upstreamReq = https.get('https://pos.quixpos.com/candidate/android-apk.json', { timeout: 4000 }, (upRes) => {
        if (upRes.statusCode === 200) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          })
          upRes.pipe(res)
          return
        }
        upRes.resume()
        if (fs.existsSync(localManifest)) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          })
          res.end(fs.readFileSync(localManifest, 'utf-8'))
        } else {
          res.statusCode = 404
          res.end('{}')
        }
      })
      upstreamReq.on('error', () => {
        if (fs.existsSync(localManifest)) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          })
          res.end(fs.readFileSync(localManifest, 'utf-8'))
        } else {
          res.statusCode = 502
          res.end('{}')
        }
      })
      return
    }

    // Serve synced Android POS changelog with CORS + no-cache (mirrors production nginx)
    const reqUrl = new URL(url, 'http://localhost')
    if (reqUrl.pathname === '/android_changelog') {
      res.writeHead(301, { Location: `/android_changelog/${reqUrl.search}` })
      res.end()
      return
    }
    if (reqUrl.pathname.startsWith('/android_changelog/')) {
      const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Origin, Content-Type, Accept, Cache-Control, Pragma',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { ...corsHeaders, 'Access-Control-Max-Age': '86400' })
        res.end()
        return
      }
      let rel
      try {
        rel = decodeURIComponent(reqUrl.pathname.slice('/android_changelog/'.length)) || 'index.html'
      } catch {
        res.writeHead(400, { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Bad Request')
        return
      }
      const roots = [
        path.resolve(__dirname, 'public/android_changelog'),
        path.resolve(__dirname, 'dist/android_changelog'),
      ]
      let servedPath = null
      for (const baseDir of roots) {
        const candidate = path.resolve(baseDir, rel.endsWith('/') ? `${rel}index.html` : rel)
        if (!candidate.startsWith(`${baseDir}${path.sep}`) && candidate !== baseDir) {
          continue
        }
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          servedPath = candidate
          break
        }
      }
      if (!servedPath) {
        res.writeHead(404, { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Not Found')
        return
      }
      const ext = path.extname(servedPath).toLowerCase()
      const contentType =
        ext === '.json'
          ? 'application/json; charset=utf-8'
          : ext === '.html'
            ? 'text/html; charset=utf-8'
            : ext === '.md'
              ? 'text/markdown; charset=utf-8'
              : 'application/octet-stream'
      res.writeHead(200, { ...corsHeaders, 'Content-Type': contentType })
      if (req.method === 'HEAD') {
        res.end()
      } else {
        fs.createReadStream(servedPath).pipe(res)
      }
      return
    }

    // Proxy /api and /.well-known to the backend
    if (url === '/api' || url.startsWith('/api/') || url.startsWith('/.well-known')) {
      const proxyReq = http.request(
        {
          hostname: API_TARGET.hostname,
          port: API_TARGET.port,
          path: url,
          method: req.method,
          headers: { ...req.headers, host: API_TARGET.host },
        },
        (proxyRes) => {
          res.writeHead(proxyRes.statusCode || 502, proxyRes.headers)
          proxyRes.pipe(res)
        },
      )
      proxyReq.on('error', (err) => {
        console.error('[api proxy]', err.message)
        res.statusCode = 502
        res.end(JSON.stringify({ error: 'Backend nicht erreichbar' }))
      })
      req.pipe(proxyReq)
      return
    }

    // Let Vite handle internal / assets / dependencies / static manifests
    if (
      url.startsWith('/@') ||
      url.startsWith('/src') ||
      url.startsWith('/node_modules') ||
      url.startsWith('/public') ||
      url.startsWith('/docs/images') ||
      url.startsWith('/docs/og') ||
      url.startsWith('/favicon') ||
      url.startsWith('/.well-known') ||
      url === '/robots.txt' ||
      url === '/sitemap.xml' ||
      url === '/llms.txt' ||
      url === '/llms-full.txt' ||
      url === '/ai-catalog.json' ||
      (/\.[a-zA-Z0-9]+$/.test(url) && !url.endsWith('.html'))
    ) {
      vite.middlewares(req, res, () => {
        res.statusCode = 404
        res.end()
      })
      return
    }

    (async () => {
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8')
        template = await vite.transformIndexHtml(url, template)

        const { render } = await vite.ssrLoadModule('/src/entry-server.tsx')
        const { html, title, description, headTags, normalizedRoute } = render(url)

        let pageHtml = template.replace(
          /<div id="app"><!--ssr-outlet--><\/div>/,
          () => `<div id="app" data-ssr-route="${escapeHtmlAttr(normalizedRoute || url)}">${html}</div>`,
        )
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

        res.statusCode = 200
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(pageHtml)
      } catch (e) {
        vite.ssrFixStacktrace(e)
        console.error(e)
        res.statusCode = 500
        res.end(e.stack)
      }
    })()
  })

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5173
  server.listen(port, () => {
    console.log(`[SSR Dev Server] Running at http://localhost:${port}`)
  })
}

startServer()
