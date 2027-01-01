#!/usr/bin/env node
/**
 * generate-blog-assets.mjs
 *
 * Fetches published blog posts from posshopback and generates:
 *   1. Branded 1200x630 OG/Twitter JPEG cards -> public/blog/og/<slug>.jpg & public/blog/og/index.jpg (+ dist/)
 *   2. RSS 2.0 feed                           -> public/blog/rss.xml (+ dist/)
 *   3. Atom 1.0 feed                          -> public/blog/atom.xml (+ dist/)
 *   4. Raw Markdown files for AI agents       -> public/blog.md & public/blog/<slug>.md (+ dist/)
 *
 * Gracefully preserves existing outputs if the backend API is unreachable.
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT, 'public')
const DIST_DIR = path.join(ROOT, 'dist')
const LOGO_SVG_PATH = path.join(PUBLIC_DIR, 'quixpos-logo-chromatic.svg')
const OG_CACHE_FILE = path.join(ROOT, '.cache', 'blog-og-hashes.json')

const SITE_URL = 'https://quixpos.com'
const API_BASE = (
  process.env.BLOG_SSG_API_URL ||
  process.env.API_PROXY_TARGET ||
  'http://127.0.0.1:4300'
).replace(/\/+$/, '')

const OG_DESIGN_VERSION = 3

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function escapeCdata(str) {
  return String(str ?? '').replace(/\]\]>/g, ']]]]><![CDATA[>')
}

function formatDeDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function toRfc822(iso) {
  const d = iso ? new Date(iso) : new Date()
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString()
}

function toIsoDate(iso) {
  const d = iso ? new Date(iso) : new Date()
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
}

function absolutizeMarkdownUrls(md) {
  return String(md || '').replace(
    /(!?\[[^\]]*\]\()(\/[^)\s]+)([^)]*\))/g,
    (_, open, relPath, rest) => `${open}${SITE_URL}${relPath}${rest}`,
  )
}

function yamlScalar(val) {
  const s = String(val ?? '').replace(/\r?\n/g, ' ').trim()
  return JSON.stringify(s)
}

function buildPostMarkdownFile(post) {
  const canonicalUrl = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`
  const ogImage = `${SITE_URL}/blog/og/${encodeURIComponent(post.slug)}.jpg`
  const published = post.publishedAt || post.createdAt || ''
  const updated = post.updatedAt || published
  const frontmatter = [
    '---',
    `title: ${yamlScalar(post.title)}`,
    `slug: ${yamlScalar(post.slug)}`,
    `url: ${yamlScalar(canonicalUrl)}`,
    `markdown_url: ${yamlScalar(`${SITE_URL}/api/blog/${encodeURIComponent(post.slug)}.md`)}`,
    `og_image: ${yamlScalar(ogImage)}`,
    `date_published: ${yamlScalar(published)}`,
    `date_modified: ${yamlScalar(updated)}`,
    `reading_minutes: ${Number(post.readingMinutes || 1)}`,
    `excerpt: ${yamlScalar(post.excerpt || '')}`,
    ...(post.seriesSlug
      ? [
          `series_slug: ${yamlScalar(post.seriesSlug)}`,
          `series_title: ${yamlScalar(post.seriesTitle || post.seriesSlug)}`,
          `series_url: ${yamlScalar(`${SITE_URL}/blog/series/${encodeURIComponent(post.seriesSlug)}`)}`,
          ...(post.seriesOrder != null ? [`series_order: ${Number(post.seriesOrder)}`] : []),
        ]
      : []),
    '---',
    '',
    `# ${post.title}`,
    '',
  ]
  if (post.rawExcerpt || post.excerpt) {
    frontmatter.push(`> ${post.rawExcerpt || post.excerpt}`, '')
  }
  frontmatter.push(absolutizeMarkdownUrls(post.contentMd || '').trim(), '')
  return frontmatter.join('\n')
}

function buildBlogIndexMarkdown(posts, seriesList = []) {
  const lines = [
    '---',
    'title: "QuixPOS Blog"',
    `url: "${SITE_URL}/blog"`,
    `rss: "${SITE_URL}/blog/rss.xml"`,
    `atom: "${SITE_URL}/blog/atom.xml"`,
    `post_count: ${posts.length}`,
    `series_count: ${seriesList.length}`,
    '---',
    '',
    '# QuixPOS Blog',
    '',
    'Neuigkeiten, Release-Highlights, Praxis-Tipps und Hintergründe rund um QuixPOS.',
    '',
    `- RSS Feed: ${SITE_URL}/blog/rss.xml`,
    `- Atom Feed: ${SITE_URL}/blog/atom.xml`,
    '',
  ]
  if (seriesList.length > 0) {
    lines.push('## Artikelserien', '')
    for (const s of seriesList) {
      const seriesUrl = `${SITE_URL}/blog/series/${encodeURIComponent(s.slug)}`
      const label = s.count === 1 ? '1 Teil' : `${s.count} Teile`
      lines.push(`- [${s.title}](${seriesUrl}) (${label})`)
    }
    lines.push('')
  }
  lines.push('## Beiträge', '')
  for (const post of posts) {
    const date = (post.publishedAt || post.createdAt || '').slice(0, 10)
    const htmlUrl = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`
    const mdUrl = `${SITE_URL}/api/blog/${encodeURIComponent(post.slug)}.md`
    lines.push(`### [${post.title}](${htmlUrl})`)
    lines.push('')
    const seriesInfo = post.seriesSlug
      ? ` · Serie: [${post.seriesTitle || post.seriesSlug}](${SITE_URL}/blog/series/${encodeURIComponent(post.seriesSlug)})${post.seriesOrder ? ` (Teil ${post.seriesOrder})` : ''}`
      : ''
    lines.push(`- Datum: ${date || 'Unbekannt'} · Lesezeit: ca. ${post.readingMinutes || 1} Min.${seriesInfo}`)
    lines.push(`- Markdown: ${mdUrl}`)
    if (post.excerpt) {
      lines.push('')
      lines.push(post.excerpt)
    }
    lines.push('')
  }
  return lines.join('\n')
}

function simpleMarkdownToFeedHtml(md) {
  const lines = absolutizeMarkdownUrls(md).replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0
  const esc = (t) =>
    String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const inline = (t) =>
    esc(t)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>')

  while (i < lines.length) {
    const trimmed = lines[i].trim()
    if (!trimmed) {
      i++
      continue
    }
    const imgMatch = /^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)(?:\s+[^)]*)?\)(?:\{[^}]+\})?$/.exec(trimmed)
    if (imgMatch) {
      out.push(`<p><img src="${esc(imgMatch[2])}" alt="${esc(imgMatch[1])}" /></p>`)
      i++
      continue
    }
    const hMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed)
    if (hMatch) {
      const lvl = Math.min(4, hMatch[1].length + 1)
      out.push(`<h${lvl}>${inline(hMatch[2])}</h${lvl}>`)
      i++
      continue
    }
    if (trimmed.includes('|') && i + 1 < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
      const splitRow = (line) =>
        line
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
      const headers = splitRow(lines[i])
      i += 2
      const rows = []
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitRow(lines[i]))
        i++
      }
      out.push(
        `<table><thead><tr>${headers.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows
          .map((r) => `<tr>${headers.map((_, idx) => `<td>${inline(r[idx] || '')}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`,
      )
      continue
    }
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(`<li>${inline(lines[i].trim().replace(/^[-*+]\s+/, ''))}</li>`)
        i++
      }
      out.push(`<ul>${items.join('')}</ul>`)
      continue
    }
    out.push(`<p>${inline(trimmed)}</p>`)
    i++
  }
  return out.join('\n')
}

function buildRssXml(posts, ogSizesBySlug) {
  const newestDate = posts[0]?.updatedAt || posts[0]?.publishedAt || new Date().toISOString()
  const items = posts.map((post) => {
    const link = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`
    const ogUrl = `${SITE_URL}/blog/og/${encodeURIComponent(post.slug)}.jpg`
    const ogBytes = ogSizesBySlug[post.slug] || 0
    const htmlContent = simpleMarkdownToFeedHtml(post.contentMd || '')
    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${escapeXml(toRfc822(post.publishedAt || post.createdAt))}</pubDate>`,
      post.seriesTitle ? `      <category>${escapeXml(post.seriesTitle)}</category>` : '',
      `      <description>${escapeXml(post.excerpt || '')}</description>`,
      ogBytes > 0
        ? `      <enclosure url="${escapeXml(ogUrl)}" length="${ogBytes}" type="image/jpeg" />`
        : '',
      `      <media:content url="${escapeXml(ogUrl)}" medium="image" type="image/jpeg" width="1200" height="630" />`,
      `      <content:encoded><![CDATA[${escapeCdata(htmlContent)}]]></content:encoded>`,
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">',
    '  <channel>',
    '    <title>QuixPOS Blog</title>',
    `    <link>${SITE_URL}/blog</link>`,
    `    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />`,
    '    <description>Neuigkeiten, Release-Highlights, Praxis-Tipps und Hintergründe rund um QuixPOS.</description>',
    '    <language>de-DE</language>',
    `    <lastBuildDate>${escapeXml(toRfc822(newestDate))}</lastBuildDate>`,
    '    <image>',
    `      <url>${SITE_URL}/quixpos-logo.png</url>`,
    '      <title>QuixPOS Blog</title>',
    `      <link>${SITE_URL}/blog</link>`,
    '    </image>',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}

function buildAtomXml(posts) {
  const newestDate = posts[0]?.updatedAt || posts[0]?.publishedAt || new Date().toISOString()
  const entries = posts.map((post) => {
    const link = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`
    const mdLink = `${SITE_URL}/api/blog/${encodeURIComponent(post.slug)}.md`
    const ogUrl = `${SITE_URL}/blog/og/${encodeURIComponent(post.slug)}.jpg`
    const published = toIsoDate(post.publishedAt || post.createdAt)
    const updated = toIsoDate(post.updatedAt || post.publishedAt || post.createdAt)
    const htmlContent = simpleMarkdownToFeedHtml(post.contentMd || '')
    return [
      '  <entry>',
      `    <id>${escapeXml(link)}</id>`,
      `    <title>${escapeXml(post.title)}</title>`,
      `    <link rel="alternate" type="text/html" href="${escapeXml(link)}" />`,
      `    <link rel="alternate" type="text/markdown" href="${escapeXml(mdLink)}" />`,
      `    <link rel="enclosure" type="image/jpeg" href="${escapeXml(ogUrl)}" />`,
      `    <published>${escapeXml(published)}</published>`,
      `    <updated>${escapeXml(updated)}</updated>`,
      post.seriesSlug
        ? `    <category term="${escapeXml(post.seriesSlug)}" label="${escapeXml(post.seriesTitle || post.seriesSlug)}" />`
        : '',
      `    <summary>${escapeXml(post.excerpt || '')}</summary>`,
      `    <content type="html">${escapeXml(htmlContent)}</content>`,
      '  </entry>',
    ]
      .filter(Boolean)
      .join('\n')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="de-DE">',
    `  <id>${SITE_URL}/blog</id>`,
    '  <title>QuixPOS Blog</title>',
    '  <subtitle>Neuigkeiten, Release-Highlights, Praxis-Tipps und Hintergründe rund um QuixPOS.</subtitle>',
    `  <updated>${escapeXml(toIsoDate(newestDate))}</updated>`,
    `  <link rel="self" type="application/atom+xml" href="${SITE_URL}/blog/atom.xml" />`,
    `  <link rel="alternate" type="text/html" href="${SITE_URL}/blog" />`,
    `  <link rel="alternate" type="text/markdown" href="${SITE_URL}/api/blog/index.md" />`,
    `  <icon>${SITE_URL}/favicon-48.png</icon>`,
    `  <logo>${SITE_URL}/quixpos-logo.png</logo>`,
    '  <author>',
    '    <name>QuixPOS (Seb Green)</name>',
    `    <uri>${SITE_URL}/</uri>`,
    '    <email>quixpos@gmail.com</email>',
    '  </author>',
    ...entries,
    '</feed>',
    '',
  ].join('\n')
}

/* ---------------------------------------------------------------------------
   Branded 1200x630 Open Graph / Twitter Card Generator (JPEG via sharp)
   Matches QuixPOS flat #0b1220 + #2dd4a8 aesthetic from sync-kb-docs.mjs
   --------------------------------------------------------------------------- */

function tokenizeForWrap(text, maxCharsPerLine) {
  const rawWords = String(text || '').split(/\s+/).filter(Boolean)
  const tokens = []
  for (const word of rawWords) {
    if (word.length <= maxCharsPerLine) {
      tokens.push({ text: word, joinNoSpace: false })
      continue
    }
    const parts = word.split(/(?<=[-/])/).filter(Boolean)
    if (parts.length > 1) {
      parts.forEach((p, idx) => {
        if (p.length <= maxCharsPerLine) {
          tokens.push({ text: p, joinNoSpace: idx > 0 })
        } else {
          for (let i = 0; i < p.length; i += maxCharsPerLine - 1) {
            const chunk = p.slice(i, i + maxCharsPerLine - 1)
            const more = i + maxCharsPerLine - 1 < p.length
            tokens.push({ text: more ? chunk + '-' : chunk, joinNoSpace: idx > 0 && i === 0 })
          }
        }
      })
    } else {
      for (let i = 0; i < word.length; i += maxCharsPerLine - 1) {
        const chunk = word.slice(i, i + maxCharsPerLine - 1)
        const more = i + maxCharsPerLine - 1 < word.length
        tokens.push({ text: more ? chunk + '-' : chunk, joinNoSpace: false })
      }
    }
  }
  return tokens
}

function wrapText(text, maxCharsPerLine, maxLines) {
  const tokens = tokenizeForWrap(text, maxCharsPerLine)
  const lines = []
  let current = ''
  let consumedCount = 0

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]
    if (!current) {
      current = tok.text
      consumedCount = i + 1
      continue
    }
    const sep = tok.joinNoSpace ? '' : ' '
    if (current.length + sep.length + tok.text.length <= maxCharsPerLine) {
      current += sep + tok.text
      consumedCount = i + 1
    } else {
      lines.push(current)
      if (lines.length === maxLines) {
        current = ''
        break
      }
      current = tok.text
      consumedCount = i + 1
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current)
  }

  if (consumedCount < tokens.length && lines.length > 0) {
    let last = lines[lines.length - 1]
    if (last.length > maxCharsPerLine - 1) {
      last = last.slice(0, maxCharsPerLine - 1).replace(/\s+\S*$/, '')
    }
    last = last.replace(/[,;:\-–—/(]+$/, '').trim()
    lines[lines.length - 1] = last + '…'
  }
  return lines
}

function loadLogoInnerPaths() {
  try {
    const svg = fs.readFileSync(LOGO_SVG_PATH, 'utf8')
    return svg.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '')
  } catch {
    return ''
  }
}

function extractHeadings(md) {
  const out = []
  for (const line of String(md || '').split(/\r?\n/)) {
    const m = /^#{2,3}\s+(.+)$/.exec(line.trim())
    if (m) out.push(m[1].replace(/[*_`]/g, '').trim())
  }
  return out
}

function buildBlogOgSvg({
  title,
  excerpt,
  footerMeta,
  highlights,
  hasImage,
  box,
  logoInnerPaths,
  brandLabel = 'Blog',
}) {
  const leftX = 40
  const rightStart = hasImage ? box.x : 660
  const colWidth = rightStart - leftX - 32

  let titleFontSize
  if (colWidth >= 540) {
    titleFontSize = title.length > 56 ? 38 : title.length > 36 ? 44 : 50
  } else {
    titleFontSize = title.length > 56 ? 32 : title.length > 36 ? 36 : 42
  }
  const titleCharsPerLine = Math.max(14, Math.floor(colWidth / (titleFontSize * 0.56)))
  const titleLines = wrapText(title, titleCharsPerLine, 4)
  const titleLineHeight = Math.round(titleFontSize * 1.18)

  const descFontSize = colWidth >= 540 ? 23 : 20
  const descCharsPerLine = Math.max(22, Math.floor(colWidth / (descFontSize * 0.54)))
  const descMaxLines = titleLines.length >= 4 ? 3 : 4
  const descLines = wrapText(excerpt || '', descCharsPerLine, descMaxLines)
  const descLineHeight = Math.round(descFontSize * 1.38)

  const titleStartY = titleLines.length >= 4 ? 168 : 186
  const descStartY = titleStartY + titleLines.length * titleLineHeight + 22

  let rightPanelSvg = ''
  if (hasImage) {
    rightPanelSvg = `
      <rect x="${box.x - 2}" y="${box.y - 2}" width="${box.w + 4}" height="${box.h + 4}" rx="18" fill="${box.frameBg}" stroke="#243247" stroke-width="2"/>
    `
  } else {
    const items = (highlights && highlights.length > 0
      ? highlights
      : ['Release-Highlights & Updates', 'Praxis-Tipps für den Ladenalltag', 'TSE-, Hardware- & KI-Einblicke']
    ).slice(0, 5)
    const bulletItems = items
      .map((h, idx) => {
        const y = 126 + idx * 92
        const wrapped = wrapText(h, 29, 2)
        const tspans = wrapped
          .map((l, li) => `<tspan x="716" dy="${li === 0 ? 0 : 30}">${escapeXml(l)}</tspan>`)
          .join('')
        return `
          <rect x="690" y="${y - 14}" width="10" height="10" rx="2" fill="#2dd4a8"/>
          <text x="716" y="${y}" font-family="Lato, DejaVu Sans, sans-serif" font-size="23" font-weight="600" fill="#e2e8f0">${tspans}</text>
        `
      })
      .join('')
    rightPanelSvg = `
      <rect x="660" y="28" width="512" height="574" rx="18" fill="#111c2e" stroke="#243247" stroke-width="2"/>
      ${bulletItems}
    `
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <clipPath id="left-col"><rect x="0" y="0" width="${rightStart - 16}" height="630"/></clipPath>
    </defs>

    <rect width="1200" height="630" fill="#0b1220"/>

    <g clip-path="url(#left-col)">
      <g transform="translate(${leftX}, 40) scale(0.20)">
        ${logoInnerPaths}
      </g>
      <text x="${leftX + 64}" y="76" font-family="Lato, DejaVu Sans, sans-serif" font-size="34" font-weight="800" fill="#ffffff">QuixPOS</text>
      <text x="${leftX + 218}" y="76" font-family="Lato, DejaVu Sans, sans-serif" font-size="34" font-weight="700" fill="#2dd4a8">${escapeXml(brandLabel)}</text>

      <text x="${leftX}" y="${titleStartY}" font-family="Lato, DejaVu Sans, sans-serif" font-size="${titleFontSize}" font-weight="800" fill="#ffffff">
        ${titleLines
          .map((l, idx) => `<tspan x="${leftX}" dy="${idx === 0 ? 0 : titleLineHeight}">${escapeXml(l)}</tspan>`)
          .join('')}
      </text>

      <text x="${leftX}" y="${descStartY}" font-family="Lato, DejaVu Sans, sans-serif" font-size="${descFontSize}" font-weight="400" fill="#cbd5e1">
        ${descLines
          .map((l, idx) => `<tspan x="${leftX}" dy="${idx === 0 ? 0 : descLineHeight}">${escapeXml(l)}</tspan>`)
          .join('')}
      </text>

      <text x="${leftX}" y="582" font-family="Lato, DejaVu Sans, sans-serif" font-size="22" font-weight="700" fill="#2dd4a8">${escapeXml(footerMeta)}</text>
    </g>

    ${rightPanelSvg}
  </svg>`
}

async function detectCornerBackground(imgBuf) {
  try {
    const { data, info } = await sharp(imgBuf)
      .ensureAlpha()
      .resize(16, 16, { fit: 'fill' })
      .raw()
      .toBuffer({ resolveWithObject: true })
    const r = data[0] ?? 17
    const g = data[1] ?? 28
    const b = data[2] ?? 46
    const a = data[3] ?? 255
    if (a < 200) return { r: 247, g: 250, b: 252, alpha: 1, hex: '#f7fafc' }
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
    return { r, g, b, alpha: 1, hex }
  } catch {
    return { r: 17, g: 28, b: 46, alpha: 1, hex: '#111c2e' }
  }
}

async function renderOgCardToBuffer({
  title,
  excerpt,
  footerMeta,
  highlights,
  imageBuf,
  logoInnerPaths,
  brandLabel = 'Blog',
}) {
  if (imageBuf) {
    const bg = await detectCornerBackground(imageBuf)
    const meta = await sharp(imageBuf).metadata()
    const origW = meta.width || 1600
    const origH = meta.height || 900
    const aspect = origW / origH

    const margin = 28
    const maxW = 660
    const maxH = 630 - margin * 2 // 574
    const innerPad = 10

    let innerW = maxW - innerPad * 2
    let innerH = Math.round(innerW / aspect)
    if (innerH > maxH - innerPad * 2) {
      innerH = maxH - innerPad * 2
      innerW = Math.round(innerH * aspect)
    }

    const boxW = innerW + innerPad * 2
    const boxH = innerH + innerPad * 2
    const box = {
      x: 1200 - margin - boxW,
      y: Math.round((630 - boxH) / 2),
      w: boxW,
      h: boxH,
      frameBg: bg.hex,
    }

    const resizedImg = await sharp(imageBuf)
      .resize(innerW, innerH, {
        fit: 'contain',
        background: { r: bg.r, g: bg.g, b: bg.b, alpha: 1 },
      })
      .extend({
        top: innerPad,
        bottom: innerPad,
        left: innerPad,
        right: innerPad,
        background: { r: bg.r, g: bg.g, b: bg.b, alpha: 1 },
      })
      .png()
      .toBuffer()

    const maskSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${box.w}" height="${box.h}"><rect width="${box.w}" height="${box.h}" rx="16" ry="16" fill="#fff"/></svg>`,
    )
    const roundedShot = await sharp(resizedImg)
      .composite([{ input: maskSvg, blend: 'dest-in' }])
      .png()
      .toBuffer()

    const svgBuf = Buffer.from(
      buildBlogOgSvg({ title, excerpt, footerMeta, highlights, hasImage: true, box, logoInnerPaths, brandLabel }),
    )
    return sharp(svgBuf)
      .composite([{ input: roundedShot, left: box.x, top: box.y }])
      .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toBuffer()
  }

  const svgBuf = Buffer.from(
    buildBlogOgSvg({ title, excerpt, footerMeta, highlights, hasImage: false, box: null, logoInnerPaths, brandLabel }),
  )
  return sharp(svgBuf)
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer()
}

function writeTargets(relPath, content) {
  const targets = [path.join(PUBLIC_DIR, relPath)]
  if (fs.existsSync(DIST_DIR)) {
    targets.push(path.join(DIST_DIR, relPath))
  }
  for (const target of targets) {
    fs.mkdirSync(path.dirname(target), { recursive: true })
    if (Buffer.isBuffer(content)) {
      fs.writeFileSync(target, content)
    } else {
      fs.writeFileSync(target, content, 'utf8')
    }
  }
}

async function fetchPublishedPosts() {
  const listRes = await fetch(`${API_BASE}/api/blog`, { signal: AbortSignal.timeout(4000) })
  if (!listRes.ok) {
    throw new Error(`HTTP ${listRes.status}`)
  }
  const listJson = await listRes.json()
  const summaries = Array.isArray(listJson?.posts) ? listJson.posts : []
  const seriesList = Array.isArray(listJson?.seriesList) ? listJson.seriesList : []
  const posts = []
  for (const s of summaries) {
    if (!s?.slug) continue
    try {
      const detailRes = await fetch(`${API_BASE}/api/blog/${encodeURIComponent(s.slug)}`, {
        signal: AbortSignal.timeout(4000),
      })
      if (detailRes.ok) {
        const detailJson = await detailRes.json()
        if (detailJson?.post) {
          posts.push(detailJson.post)
          continue
        }
      }
    } catch {
      /* fallback to summary */
    }
    posts.push(s)
  }
  return { posts, seriesList }
}

async function fetchImageBuffer(coverImageUrl) {
  if (!coverImageUrl) return null
  const url = coverImageUrl.startsWith('http') ? coverImageUrl : `${API_BASE}${coverImageUrl}`
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return null
    const buf = Buffer.from(await res.arrayBuffer())
    return buf.length > 0 ? buf : null
  } catch {
    return null
  }
}

async function main() {
  let posts
  let seriesList
  try {
    const fetched = await fetchPublishedPosts()
    posts = fetched.posts
    seriesList = fetched.seriesList
  } catch (err) {
    console.warn(`[blog-assets] Backend unreachable at ${API_BASE} (${err?.message || err}); skipping regeneration.`)
    return
  }

  const logoInnerPaths = loadLogoInnerPaths()
  fs.mkdirSync(path.dirname(OG_CACHE_FILE), { recursive: true })
  let prevCache = {}
  if (fs.existsSync(OG_CACHE_FILE)) {
    try {
      prevCache = JSON.parse(fs.readFileSync(OG_CACHE_FILE, 'utf8'))
    } catch {
      prevCache = {}
    }
  }
  const nextCache = {}
  const ogSizesBySlug = {}

  // 1. Branded hub OG card (/blog/og/index.jpg)
  const hubHash = crypto
    .createHash('sha1')
    .update(
      JSON.stringify({
        v: OG_DESIGN_VERSION,
        kind: 'hub',
        titles: posts.slice(0, 5).map((p) => p.title),
      }),
    )
    .digest('hex')
  nextCache['__hub__'] = hubHash
  const hubPublicPath = path.join(PUBLIC_DIR, 'blog', 'og', 'index.jpg')
  if (prevCache['__hub__'] !== hubHash || !fs.existsSync(hubPublicPath)) {
    const hubBuf = await renderOgCardToBuffer({
      title: 'QuixPOS Blog',
      excerpt: 'Release-Highlights, Praxis-Tipps für den Ladenalltag, TSE-, Hardware- und KI-Einblicke.',
      footerMeta: 'quixpos.com/blog',
      highlights: posts.slice(0, 5).map((p) => p.title),
      imageBuf: null,
      logoInnerPaths,
    })
    writeTargets('blog/og/index.jpg', hubBuf)
  } else if (fs.existsSync(DIST_DIR)) {
    writeTargets('blog/og/index.jpg', fs.readFileSync(hubPublicPath))
  }

  // 2. Per-post branded OG cards + raw Markdown files
  const expectedOgNames = new Set(['index.jpg'])
  const expectedMdNames = new Set()

  for (const post of posts) {
    const slug = post.slug
    const ogFilename = `${slug}.jpg`
    expectedOgNames.add(ogFilename)
    expectedMdNames.add(`${slug}.md`)

    const postHash = crypto
      .createHash('sha1')
      .update(
        JSON.stringify({
          v: OG_DESIGN_VERSION,
          slug,
          title: post.title,
          excerpt: post.excerpt,
          coverImageUrl: post.coverImageUrl || '',
          publishedAt: post.publishedAt || '',
          readingMinutes: post.readingMinutes || 1,
        }),
      )
      .digest('hex')
    nextCache[slug] = postHash

    const ogPublicPath = path.join(PUBLIC_DIR, 'blog', 'og', ogFilename)
    let ogBuf
    if (prevCache[slug] !== postHash || !fs.existsSync(ogPublicPath)) {
      const imageBuf = await fetchImageBuffer(post.coverImageUrl)
      const dateStr = formatDeDate(post.publishedAt || post.createdAt)
      const footerMeta = [dateStr, `ca. ${post.readingMinutes || 1} Min.`, 'quixpos.com/blog']
        .filter(Boolean)
        .join(' · ')
      ogBuf = await renderOgCardToBuffer({
        title: post.title,
        excerpt: post.excerpt,
        footerMeta,
        highlights: extractHeadings(post.contentMd),
        imageBuf,
        logoInnerPaths,
      })
      writeTargets(`blog/og/${ogFilename}`, ogBuf)
      console.log(`[blog-assets] ✓ OG card: blog/og/${ogFilename} (${(ogBuf.length / 1024).toFixed(1)} KB)`)
    } else {
      ogBuf = fs.readFileSync(ogPublicPath)
      if (fs.existsSync(DIST_DIR)) {
        writeTargets(`blog/og/${ogFilename}`, ogBuf)
      }
    }
    ogSizesBySlug[slug] = ogBuf.length

    // Raw Markdown file per post
    const postMd = buildPostMarkdownFile(post)
    writeTargets(`blog/${slug}.md`, postMd)
  }

  // 2b. Per-series branded OG cards (/blog/og/series-<slug>.jpg)
  for (const s of seriesList) {
    if (!s?.slug) continue
    const ogFilename = `series-${s.slug}.jpg`
    expectedOgNames.add(ogFilename)
    const seriesPosts = posts
      .filter((p) => p.seriesSlug && p.seriesSlug.toLowerCase() === s.slug.toLowerCase())
      .sort((a, b) => (a.seriesOrder ?? 999999) - (b.seriesOrder ?? 999999))
    const highlights = seriesPosts.map((p, idx) => {
      let shortTitle = String(p.title || '').trim()
      const escapedSeries = s.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const stripped = shortTitle.replace(new RegExp(`^${escapedSeries}\\s*[:–—-]\\s*`, 'i'), '').trim()
      if (stripped) shortTitle = stripped
      return `Teil ${p.seriesOrder ?? idx + 1}: ${shortTitle}`
    })
    const seriesHash = crypto
      .createHash('sha1')
      .update(
        JSON.stringify({
          v: OG_DESIGN_VERSION,
          kind: 'series',
          slug: s.slug,
          title: s.title,
          count: seriesPosts.length,
          highlights,
        }),
      )
      .digest('hex')
    const cacheKey = `series:${s.slug}`
    nextCache[cacheKey] = seriesHash

    const ogPublicPath = path.join(PUBLIC_DIR, 'blog', 'og', ogFilename)
    if (prevCache[cacheKey] !== seriesHash || !fs.existsSync(ogPublicPath)) {
      const partLabel = seriesPosts.length === 1 ? '1 Teil' : `${seriesPosts.length} Teile`
      const seriesExcerpt =
        seriesPosts[0]?.excerpt ||
        `Alle Beiträge der Artikelserie „${s.title}“ im QuixPOS Blog.`
      const ogBuf = await renderOgCardToBuffer({
        title: s.title,
        excerpt: seriesExcerpt,
        footerMeta: `Artikelserie · ${partLabel} · quixpos.com/blog`,
        highlights,
        imageBuf: null,
        logoInnerPaths,
        brandLabel: 'Serie',
      })
      writeTargets(`blog/og/${ogFilename}`, ogBuf)
      console.log(`[blog-assets] ✓ Series OG card: blog/og/${ogFilename} (${(ogBuf.length / 1024).toFixed(1)} KB)`)
    } else if (fs.existsSync(DIST_DIR)) {
      writeTargets(`blog/og/${ogFilename}`, fs.readFileSync(ogPublicPath))
    }
  }

  // Prune stale OG cards & .md files from public/blog/
  for (const baseDir of [PUBLIC_DIR, ...(fs.existsSync(DIST_DIR) ? [DIST_DIR] : [])]) {
    const ogDir = path.join(baseDir, 'blog', 'og')
    if (fs.existsSync(ogDir)) {
      for (const file of fs.readdirSync(ogDir)) {
        if (file.endsWith('.jpg') && !expectedOgNames.has(file)) {
          fs.unlinkSync(path.join(ogDir, file))
        }
      }
    }
    const blogDir = path.join(baseDir, 'blog')
    if (fs.existsSync(blogDir)) {
      for (const file of fs.readdirSync(blogDir)) {
        if (file.endsWith('.md') && !expectedMdNames.has(file)) {
          fs.unlinkSync(path.join(blogDir, file))
        }
      }
    }
  }

  // 3. Index Markdown + RSS 2.0 + Atom 1.0
  writeTargets('blog.md', buildBlogIndexMarkdown(posts, seriesList))
  writeTargets('blog/rss.xml', buildRssXml(posts, ogSizesBySlug))
  writeTargets('blog/atom.xml', buildAtomXml(posts))

  fs.writeFileSync(OG_CACHE_FILE, JSON.stringify(nextCache, null, 2) + '\n', 'utf8')
  console.log(
    `[blog-assets] Generated feeds (rss.xml, atom.xml), raw markdown (${posts.length} post(s) + blog.md), and branded OG cards (${seriesList.length} series).`,
  )
}

main().catch((err) => {
  console.error('[blog-assets] Error:', err)
  process.exit(1)
})
