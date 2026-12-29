#!/usr/bin/env node
/**
 * sync-kb-docs.mjs
 *
 * Auto-generates the entire quixpos_com documentation directly from the
 * 3-level German QuixPOS Knowledge Base (../quixpos-kb by default):
 *   1. src/docs/content/**           (11 categories, 98 Markdown pages)
 *   2. public/docs/images/kb/**      (195 unique AVIF screenshots)
 *   3. public/docs/og/<pageId>.jpg   (98 branded 1200x630 OG/Twitter cards)
 *   4. src/docs/docs-seo.generated.json (rich meta, OG, Twitter & JSON-LD data)
 *
 * Usage:
 *   node ./scripts/sync-kb-docs.mjs [--kb /path/to/quixpos-kb] [--optional] [--clean-images] [--clean-og]
 *
 * Environment:
 *   QUIXPOS_KB_DIR  Optional override path to the quixpos-kb directory.
 */

import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const CONTENT_OUT = path.join(ROOT, 'src', 'docs', 'content')
const SEO_DATA_OUT = path.join(ROOT, 'src', 'docs', 'docs-seo.generated.json')
const IMAGES_ROOT = path.join(ROOT, 'public', 'docs', 'images')
const IMAGES_OUT = path.join(IMAGES_ROOT, 'kb')
const OG_OUT = path.join(ROOT, 'public', 'docs', 'og')
const OG_CACHE_FILE = path.join(ROOT, '.cache', 'docs-og-cache.json')
const LOGO_SVG_PATH = path.join(ROOT, 'public', 'quixpos-logo-chromatic.svg')

const OG_DESIGN_VERSION = 'v3'

const SHORT_CATEGORY_LABELS = {
  'erste-schritte': 'Erste Schritte',
  'android-kasse-betrieb': 'Android-Kasse',
  'android-hardware-druck-tse': 'Hardware & TSE',
  'android-zahlungen-sumup': 'SumUp & Zahlung',
  'android-einstellungen-sync': 'Sync & Backups',
  'windows-server-installation': 'Windows-Server',
  'verwaltung-artikel-katalog': 'Artikel & Katalog',
  'verwaltung-lager-einkauf': 'Lager & Einkauf',
  'verwaltung-verkauf-kunden': 'Verkauf & Kunden',
  'verwaltung-einstellungen-ki': 'Mgmt & KI',
  'fehlerbehebung-faq': 'Fehlerbehebung',
}

const args = process.argv.slice(2)
function getArg(flag) {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null
}

const isOptional = args.includes('--optional')
const forceCleanImages = args.includes('--clean-images')
const forceCleanOg = args.includes('--clean-og')
const ogOnly = args.includes('--og-only')

const kbCandidates = [
  getArg('--kb'),
  process.env.QUIXPOS_KB_DIR,
  path.resolve(ROOT, '../quixpos-kb'),
  path.resolve(ROOT, '../../quixpos-kb'),
].filter(Boolean)

const KB_ROOT = kbCandidates.find((p) => fs.existsSync(path.join(p, '_meta', 'TAXONOMY.json')))

if (!KB_ROOT && !ogOnly) {
  if (isOptional && fs.existsSync(CONTENT_OUT) && fs.existsSync(SEO_DATA_OUT)) {
    console.log('[sync-kb-docs] Knowledge base directory not found; keeping existing generated docs.')
    process.exit(0)
  }
  console.error(
    '[sync-kb-docs] Error: Could not locate quixpos-kb (_meta/TAXONOMY.json). ' +
      'Pass --kb <path> or set QUIXPOS_KB_DIR.',
  )
  process.exit(1)
}

const CATEGORY_ICONS = {
  '01-erste-schritte': '🚀',
  '02-android-kasse-betrieb': '🧾',
  '03-android-hardware-druck-tse': '🖨️',
  '04-android-zahlungen-sumup': '💳',
  '05-android-einstellungen-sync': '⚙️',
  '06-windows-server-installation': '🖥️',
  '07-verwaltung-artikel-katalog': '📦',
  '08-verwaltung-lager-einkauf': '🏭',
  '09-verwaltung-verkauf-kunden': '🛒',
  '10-verwaltung-einstellungen-ki': '🤖',
  '11-fehlerbehebung-faq': '🛠️',
}

const CATEGORY_KEYWORDS = {
  '01-erste-schritte': ['QuixPOS', 'Kassensystem', 'Erste Schritte', 'Einrichtung'],
  '02-android-kasse-betrieb': ['QuixPOS', 'Android-Kasse', 'POS', 'Kassieren', 'Tagesabschluss', 'Z-Bon'],
  '03-android-hardware-druck-tse': ['QuixPOS', 'KassenSichV', 'TSE', 'Epson', 'Bondrucker', 'ZPL', 'Kundendisplay'],
  '04-android-zahlungen-sumup': ['QuixPOS', 'SumUp', 'Kartenzahlung', 'SumUp Solo', 'EC-Terminal'],
  '05-android-einstellungen-sync': ['QuixPOS', 'Android-App', 'Synchronisation', 'mDNS', 'Backup', 'S3'],
  '06-windows-server-installation': ['quixPosServer', 'Windows-Server', 'MSI-Installer', 'On-Premise', 'SQLite', 'MSSQL'],
  '07-verwaltung-artikel-katalog': ['QuixPOS Mgmt', 'Artikelverwaltung', 'Varianten', 'Staffelpreise', 'Etiketten'],
  '08-verwaltung-lager-einkauf': ['QuixPOS Mgmt', 'Warenwirtschaft', 'Wareneingang', 'Inventur', 'Lagerbestand'],
  '09-verwaltung-verkauf-kunden': ['QuixPOS Mgmt', 'Aufträge', 'DHL', 'Versand', 'Kundenverwaltung', 'Retouren'],
  '10-verwaltung-einstellungen-ki': ['QuixPOS Mgmt', 'KI-Assistent', 'Telegram-Bot', 'MCP', 'Drucker-Agent'],
  '11-fehlerbehebung-faq': ['QuixPOS', 'Fehlerbehebung', 'FAQ', 'Support', 'Diagnose'],
}

const SLUG_DISAMBIGUATION = {
  '02-android-kasse-betrieb/kunden-und-kundengruppen.md': 'kasse-kunden-und-kundengruppen',
  '09-verwaltung-verkauf-kunden/kunden-und-kundengruppen.md': 'verwaltung-kunden-und-kundengruppen',
}

/* ---------------------------------------------------------------------------
   Text & XML Helpers
   --------------------------------------------------------------------------- */
function stripBom(str) {
  return str.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripMarkdownPlain(str) {
  return String(str)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function sanitizeFrontmatterValue(str) {
  return stripMarkdownPlain(str).replace(/[\r\n]+/g, ' ').trim()
}

function areaIdFromDir(dirName) {
  return dirName.replace(/^\d+-/, '')
}

function slugifyHeading(text, usedIds) {
  const base =
    stripMarkdownPlain(text)
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'abschnitt'
  let id = base
  let n = 2
  while (usedIds.has(id)) {
    id = `${base}-${n++}`
  }
  usedIds.add(id)
  return id
}

/**
 * Trim description cleanly on a sentence or word boundary within maxLen characters
 * so Google snippets (~158 chars) and OG/Twitter cards (~200 chars) never clip mid-word.
 */
function smartTrim(text, maxLen) {
  const clean = sanitizeFrontmatterValue(text)
  if (clean.length <= maxLen) return clean

  // Try ending on the last complete sentence that fits nicely (>= 60% of budget)
  const slice = clean.slice(0, maxLen)
  const lastPeriod = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '))
  if (lastPeriod >= Math.floor(maxLen * 0.55)) {
    return slice.slice(0, lastPeriod + 1).trim()
  }

  // Otherwise break cleanly on a word boundary and append ellipsis
  const cut = clean.slice(0, maxLen - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const trimmed = (lastSpace > maxLen * 0.5 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-–—]+$/, '').trim()
  return `${trimmed}…`
}

function buildSeoTitle(title, isRoot) {
  if (isRoot) return 'QuixPOS Dokumentation – Handbuch für Android-Kasse, Windows-Server & Mgmt'
  const suffixLong = ' – QuixPOS Dokumentation'
  const suffixShort = ' – QuixPOS Docs'
  if (title.length + suffixLong.length <= 68) return `${title}${suffixLong}`
  if (title.length + suffixShort.length <= 68) return `${title}${suffixShort}`
  return `${title}${suffixShort}`
}

function countWords(mdText) {
  const plain = stripMarkdownPlain(mdText.replace(/```[\s\S]*?```/g, ' '))
  const tokens = plain.split(/\s+/).filter((t) => /[A-Za-zÄÖÜäöüß0-9]/.test(t))
  return tokens.length
}

function getPngDimensions(absPath) {
  try {
    const fd = fs.openSync(absPath, 'r')
    const buf = Buffer.alloc(24)
    fs.readSync(fd, buf, 0, 24, 0)
    fs.closeSync(fd)
    if (buf.toString('ascii', 1, 4) === 'PNG') {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
    }
  } catch {
    // ignore
  }
  return { width: 1280, height: 800 }
}

function getFileIsoDate(absPath) {
  try {
    const stat = fs.statSync(absPath)
    return stat.mtime.toISOString().split('T')[0]
  } catch {
    return new Date().toISOString().split('T')[0]
  }
}

function getGitDates(absPath) {
  const fallback = getFileIsoDate(absPath)
  try {
    const out = execFileSync(
      'git',
      ['log', '--format=%cs', '--', absPath],
      { cwd: KB_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    )
      .trim()
      .split('\n')
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    if (out.length > 0) {
      return { dateModified: out[0], datePublished: out[out.length - 1] }
    }
  } catch {
    // Not a git repo — fall back to file mtime
  }
  return { dateModified: fallback, datePublished: fallback }
}

function splitTableRow(line) {
  let trimmed = line.trim()
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1)
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1)
  const cells = []
  let cur = ''
  let inCode = false
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]
    if (ch === '`') {
      inCode = !inCode
      cur += ch
    } else if (ch === '\\' && trimmed[i + 1] === '|') {
      cur += '|'
      i++
    } else if (ch === '|' && !inCode) {
      cells.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  cells.push(cur.trim())
  return cells
}

function isTableSeparator(line) {
  const trimmed = line.trim()
  if (!trimmed.includes('|')) return false
  const cells = splitTableRow(trimmed)
  return cells.length >= 2 && cells.every((c) => /^:?-{3,}:?$/.test(c))
}

/**
 * Extract HowTo steps for docs containing sequential "Schritt 1:", "Schritt 2:" sections.
 */
function extractHowToSteps(rawBody, usedIdsForSlugs) {
  const lines = rawBody.split('\n')
  const steps = []
  let inCode = false
  let curStep = null

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (/^```/.test(trimmed)) {
      inCode = !inCode
      continue
    }
    if (inCode) continue

    const hMatch = /^#{2,3}\s+(.+)$/.exec(trimmed)
    if (hMatch) {
      if (curStep) {
        steps.push(curStep)
        curStep = null
      }
      const rawTitle = hMatch[1].trim()
      const plainTitle = stripMarkdownPlain(rawTitle)
      const anchor = slugifyHeading(rawTitle, usedIdsForSlugs)
      if (/^Schritt\s+\d+\s*:/i.test(plainTitle)) {
        curStep = { name: plainTitle, anchor, textParts: [] }
      }
      continue
    }

    if (curStep && trimmed && !/^<!--/.test(trimmed) && !/^!\[/.test(trimmed) && !/^\|/.test(trimmed)) {
      const cleanLine = stripMarkdownPlain(trimmed.replace(/^([-*]|\d+\.|>)\s*/, ''))
      if (cleanLine) curStep.textParts.push(cleanLine)
    }
  }
  if (curStep) steps.push(curStep)

  if (steps.length < 2) return []
  return steps.map((s) => ({
    name: s.name,
    anchor: s.anchor,
    text: smartTrim(s.textParts.join(' '), 380),
  }))
}

/**
 * Extract FAQPage Q&A pairs strictly from visible Symptom/Ursache/Lösung tables
 * on troubleshooting / FAQ pages (11-fehlerbehebung-faq/*).
 */
function extractFaqItems(rawBody) {
  const lines = rawBody.split('\n')
  const faqs = []
  let inCode = false

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (/^```/.test(trimmed)) {
      inCode = !inCode
      continue
    }
    if (inCode) continue

    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i]).map((h) => stripMarkdownPlain(h).toLowerCase())
      const isSymptomTable =
        headers.length >= 3 &&
        (headers[0].includes('symptom') ||
          headers[0].includes('meldung') ||
          headers[0].includes('fehler') ||
          headers[0].includes('problem') ||
          headers[0].includes('tab')) &&
        (headers[headers.length - 1].includes('lösung') ||
          headers[headers.length - 1].includes('behebung') ||
          headers[headers.length - 1].includes('aktion') ||
          headers[headers.length - 1].includes('sichtbar'))

      i += 2
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim().length > 0) {
        if (isSymptomTable) {
          const cells = splitTableRow(lines[i]).map((c) => stripMarkdownPlain(c))
          if (cells.length >= 3 && cells[0] && cells[2]) {
            const rawQ = cells[0].replace(/[:;]+$/, '').trim()
            const question = rawQ.endsWith('?') ? rawQ : `Wie behebe ich: ${rawQ}?`
            const causeLabel = headers[1].includes('ursache') ? 'Ursache: ' : ''
            const answer = `${causeLabel}${cells[1]}${cells[1].endsWith('.') ? '' : '.'} Lösung: ${cells[2]}`
            faqs.push({ question, answer })
          }
        }
        i++
      }
    }
  }

  return faqs.slice(0, 12)
}

/**
 * Extract concise page-specific German tags (5–10 items, zero keyword stuffing).
 */
function buildPageTags({ title, areaDir, appliesTo, h2Headings }) {
  const tags = new Set()
  for (const base of CATEGORY_KEYWORDS[areaDir] || ['QuixPOS']) {
    tags.add(base)
  }
  for (const app of appliesTo) {
    tags.add(app.replace(/\s*\([^)]+\)/g, '').trim())
  }
  // Extract notable capitalized domain terms from title
  const stopwords = new Set([
    'Und', 'Oder', 'Der', 'Die', 'Das', 'Den', 'Dem', 'Des', 'Ein', 'Eine', 'Einen',
    'Für', 'Mit', 'Von', 'Vom', 'Bei', 'Nach', 'Über', 'Unter', 'Auf', 'Aus', 'Alle',
    'Wie', 'Was', 'Ist', 'Sind', 'Per', 'Samt', 'Sowie', 'Nicht', 'Auch', 'Ohne',
    'Erste', 'Schritte', 'Überblick', 'Einfach', 'Direkt', 'Richtig',
  ])
  for (const word of stripMarkdownPlain(title).split(/[\s,/:()–—·+]+/)) {
    const clean = word.replace(/^["„'»]+|["“'«?!.]+$/g, '')
    if (clean.length >= 3 && /^[A-ZÄÖÜ]/.test(clean) && !stopwords.has(clean)) {
      tags.add(clean)
    }
  }
  if (tags.size < 6) {
    for (const h of h2Headings.slice(0, 3)) {
      const clean = stripMarkdownPlain(h).split(/[:(–—]/)[0].trim()
      if (clean.length >= 4 && clean.length <= 36) tags.add(clean)
    }
  }
  return [...tags].slice(0, 10)
}

/* ---------------------------------------------------------------------------
   Route Map Builder (Collision-free)
   --------------------------------------------------------------------------- */
function buildRouteMap(taxonomy) {
  const slugCounts = new Map()
  for (const area of taxonomy.areas) {
    for (const doc of area.docs) {
      slugCounts.set(doc.slug, (slugCounts.get(doc.slug) || 0) + 1)
    }
  }

  const mdRelToId = new Map()
  const usedIds = new Set()

  function register(relMd, preferredId) {
    if (usedIds.has(preferredId)) {
      throw new Error(`Duplicate generated doc page ID "${preferredId}" for ${relMd}`)
    }
    usedIds.add(preferredId)
    mdRelToId.set(relMd, preferredId)
    return preferredId
  }

  register('INDEX.md', 'uebersicht')

  for (const area of taxonomy.areas) {
    const areaId = areaIdFromDir(area.dir)
    register(`${area.dir}/INDEX.md`, areaId)

    for (const doc of area.docs) {
      const relMd = `${area.dir}/${doc.slug}.md`
      let id = SLUG_DISAMBIGUATION[relMd] || doc.slug
      if (slugCounts.get(doc.slug) > 1 && !SLUG_DISAMBIGUATION[relMd]) {
        id = `${areaId}-${doc.slug}`
      }
      if (usedIds.has(id)) {
        id = `${areaId}-${doc.slug}`
      }
      register(relMd, id)
    }
  }

  return mdRelToId
}

function rewriteLineLinks(line, sourceFileAbs, mdRelToId, unresolvedLinks, relatedTargetIds) {
  const codeSlots = []
  let work = line.replace(/`[^`]+`/g, (m) => {
    const idx = codeSlots.length
    codeSlots.push(m)
    return `\u0000C${idx}\u0000`
  })

  work = work.replace(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g, (full, label, rawHref) => {
    const href = rawHref.trim()
    if (/^(https?:|mailto:|tel:|#|\/)/i.test(href)) return full
    const [rawTarget, hash] = href.split('#')
    if (!rawTarget.endsWith('.md')) return full

    const targetAbs = path.resolve(path.dirname(sourceFileAbs), rawTarget)
    const targetRel = path.relative(KB_ROOT, targetAbs).split(path.sep).join('/')
    const targetId = mdRelToId.get(targetRel)
    if (!targetId) {
      unresolvedLinks.push({ from: path.relative(KB_ROOT, sourceFileAbs), href, targetRel })
      return full
    }
    if (relatedTargetIds) relatedTargetIds.add(targetId)
    const route = hash ? `/docs/${targetId}#${hash}` : `/docs/${targetId}`
    return `[${label}](${route})`
  })

  work = work.replace(/\u0000C(\d+)\u0000/g, (_, idx) => codeSlots[Number(idx)])
  return work
}

/* ---------------------------------------------------------------------------
   Transform KB Markdown + Collect Rich SEO Data
   --------------------------------------------------------------------------- */
function transformKbDoc({
  sourceAbs,
  areaDir,
  areaId,
  areaTitle,
  pageId,
  badge,
  isRoot,
  isAreaIndex,
  mdRelToId,
  imageTasks,
  unresolvedLinks,
}) {
  const raw = stripBom(fs.readFileSync(sourceAbs, 'utf8'))
  const titleMatch = /^#\s+(.+)$/m.exec(raw)
  const title = titleMatch ? titleMatch[1].trim() : pageId

  const appliesMatch = /^>\s*\*\*Gilt für:\*\*\s*(.+)$/m.exec(raw)
  const appliesTo = appliesMatch
    ? appliesMatch[1].split('·').map((s) => s.trim()).filter(Boolean)
    : []

  const shortMatch = /##\s+Kurzbeschreibung\s*\n+([\s\S]*?)(?=\n##\s+|\n*$)/.exec(raw)
  let abstractText = shortMatch ? sanitizeFrontmatterValue(shortMatch[1]) : ''
  if (!abstractText && isRoot) {
    abstractText =
      'Komplette deutsche QuixPOS Wissensdatenbank für die Android-Kasse, den Windows-Server (quixPosServer) und QuixPOS Mgmt – strukturiert in 11 Themenbereiche.'
  }

  const seoDescription = smartTrim(abstractText, 158)
  const socialDescription = smartTrim(abstractText, 200)

  // Build a clean web-native landing page for /docs (without Markdown/file-structure meta-text)
  if (isRoot) {
    const areaTitleById = new Map()
    const quickItems = []
    const areaItems = []

    const qMatch = /###\s+Schnellzuordnung nach Produkt \/ Frage\s*\n+([\s\S]*?)(?=\n##\s+|$)/.exec(raw)
    const aMatch = /##\s+Bereiche \(Ebene 2\)\s*\n+([\s\S]*)$/.exec(raw)

    if (aMatch) {
      for (const l of aMatch[1].split('\n')) {
        const tm = /^-\s+\*\*\[([^\]]+)\]\(\.\/([^/]+)\/INDEX\.md\)\*\*\s*(.+)$/.exec(l.trim())
        if (tm) {
          const aId = areaIdFromDir(tm[2])
          areaTitleById.set(tm[2], tm[1].trim())
          areaItems.push(`- **[${tm[1].trim()}](/docs/${aId})** ${tm[3].trim()}`)
        }
      }
    }

    if (qMatch) {
      for (const l of qMatch[1].split('\n')) {
        const qm = /^-\s+\*\*(.+?):\*\*\s*\[([^\]]+)\]\(\.\/([^/]+)\/INDEX\.md\)/.exec(l.trim())
        if (qm) {
          const dirName = qm[3]
          const aId = areaIdFromDir(dirName)
          const niceTitle = areaTitleById.get(dirName) || qm[2]
          quickItems.push(`- **${qm[1].trim()}:** [${niceTitle}](/docs/${aId})`)
        }
      }
    }

    const webTitle = 'QuixPOS Dokumentation'
    const webAbstract =
      'Offizielle deutsche Dokumentation für die QuixPOS Android-App, den Windows-Server (quixPosServer) und QuixPOS Mgmt — mit Schritt-für-Schritt-Anleitungen, Screenshots und Fehlerbehebung.'
    const webSeoDesc = smartTrim(webAbstract, 158)
    const webSocialDesc = smartTrim(webAbstract, 200)

    const bodyParts = [
      `# ${webTitle}`,
      '',
      '> [!NOTE]',
      '> Willkommen im Handbuch für Anwender und Administratoren der **QuixPOS Android-App**, des **Windows-Servers (`quixPosServer`)** sowie der Weboberfläche **QuixPOS Mgmt**.',
      '> Nutzen Sie die **Suche links in der Seitenleiste** oder wählen Sie direkt unten den passenden Themenbereich.',
      '',
      '## Schnellzuordnung nach Produkt & Aufgabe',
      '',
      ...quickItems,
      '',
      '## Alle Themenbereiche im Überblick',
      '',
      ...areaItems,
    ]

    const body = bodyParts.join('\n').trim()
    const fmLines = [
      '---',
      `id: ${pageId}`,
      `title: ${webTitle}`,
      `description: ${webSeoDesc}`,
      ...(badge ? [`badge: ${badge}`] : []),
      '---',
      '',
      body,
      '',
    ]

    const wordCount = countWords(body)
    const readingMinutes = Math.max(1, Math.round(wordCount / 210))
    const { datePublished, dateModified } = getGitDates(sourceAbs)

    return {
      markdownFileContent: fmLines.join('\n'),
      seo: {
        id: pageId,
        kind: 'hub',
        canonicalPath: '/docs',
        title: webTitle,
        seoTitle: buildSeoTitle(webTitle, true),
        seoDescription: webSeoDesc,
        socialDescription: webSocialDesc,
        abstract: webAbstract,
        categoryId: areaId,
        categoryTitle: areaTitle,
        appliesTo: ['Android-App (QuixPOS)', 'Windows-Server (quixPosServer)', 'QuixPOS Mgmt'],
        tags: ['QuixPOS', 'Dokumentation', 'Handbuch', 'Android-Kasse', 'Windows-Server', 'QuixPOS Mgmt', 'TSE', 'SumUp'],
        h2Headings: ['Schnellzuordnung nach Produkt & Aufgabe', 'Alle Themenbereiche im Überblick'],
        wordCount,
        readingMinutes,
        datePublished,
        dateModified,
        ogImage: `/docs/og/${pageId}.jpg`,
        ogImageAlt: 'QuixPOS Dokumentation – Handbuch für Android-Kasse, Windows-Server & QuixPOS Mgmt',
        screenshots: [],
        relatedIds: [],
        howToSteps: [],
        faqItems: [],
        primaryShotSrcAbs: null,
        primaryShotCaption: '',
      },
    }
  }

  const lines = raw.split('\n')
  const out = []
  const pageScreenshots = []
  const h2Headings = []
  const relatedIds = new Set()
  let inCode = false
  let inRelatedSection = false
  let skipKurzbeschreibungHeading = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (/^```/.test(trimmed)) {
      inCode = !inCode
      out.push(line)
      continue
    }
    if (inCode) {
      out.push(line)
      continue
    }

    if (/^<!--\s*AUTO:[^>]+-->$/.test(trimmed)) {
      continue
    }

    if (/^##\s+(Verwandte Themen|Verwandte Bereiche)\s*$/.test(trimmed)) {
      inRelatedSection = true
    } else if (/^##\s+/.test(trimmed)) {
      inRelatedSection = false
    }

    const appliesLineMatch = /^>\s*\*\*Gilt für:\*\*\s*(.+)$/.exec(trimmed)
    if (appliesLineMatch) {
      const items = appliesLineMatch[1]
        .split('·')
        .map((s) => s.trim())
        .filter(Boolean)
      out.push(items.map((item) => `[badge:${item}:default]`).join(' '))
      continue
    }

    if (isRoot && /^>\s*\*\*Zielgruppe:\*\*/.test(trimmed)) {
      const bqLines = []
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        bqLines.push(lines[i].trim().replace(/^>\s?/, '').replace(/\s{2}$/, ''))
        i++
      }
      i--
      out.push('> [!NOTE]')
      for (const bl of bqLines) {
        out.push(`> ${rewriteLineLinks(bl, sourceAbs, mdRelToId, unresolvedLinks, null)}`)
      }
      continue
    }

    if (/^##\s+Kurzbeschreibung\s*$/.test(trimmed)) {
      const summaryLines = []
      let j = i + 1
      while (j < lines.length && !/^##\s+/.test(lines[j].trim())) {
        if (lines[j].trim()) {
          summaryLines.push(rewriteLineLinks(lines[j].trim(), sourceAbs, mdRelToId, unresolvedLinks, null))
        }
        j++
      }
      if (summaryLines.length > 0) {
        out.push('> [!NOTE]')
        for (const sl of summaryLines) out.push(`> ${sl}`)
        out.push('')
      }
      i = j - 1
      skipKurzbeschreibungHeading = true
      continue
    }

    if (!isRoot && /^##\s+Ausführliche Beschreibung\s*$/.test(trimmed)) {
      continue
    }

    if (!isRoot && skipKurzbeschreibungHeading) {
      const hMatch = /^(#{3,4})\s+(.+)$/.exec(trimmed)
      if (hMatch) {
        const promotedLevel = hMatch[1].length - 1
        const headingText = rewriteLineLinks(hMatch[2].trim(), sourceAbs, mdRelToId, unresolvedLinks, null)
        if (promotedLevel === 2 && !/^Ansichten aus der Oberfläche/i.test(headingText)) {
          h2Headings.push(stripMarkdownPlain(headingText))
        }
        out.push(`${'#'.repeat(promotedLevel)} ${headingText}`)
        continue
      }
    }

    if (
      /^>\s?\*\*(Tipp|Praxistipp|Hinweis|Wichtig|Wichtiger Hinweis|Achtung|Warnung|Sicherheit|Sicherheitsempfehlung)/i.test(
        trimmed,
      )
    ) {
      const bqLines = []
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        bqLines.push(lines[i].trim().replace(/^>\s?/, '').replace(/\s{2}$/, ''))
        i++
      }
      i--

      const first = bqLines[0]
      let alertType = 'NOTE'
      if (/^\*\*(Tipp|Praxistipp)/i.test(first)) alertType = 'TIP'
      else if (/^\*\*(Achtung|Warnung)/i.test(first)) alertType = 'WARNING'
      else if (/^\*\*(Wichtig|Sicherheit)/i.test(first)) alertType = 'IMPORTANT'

      out.push(`> [!${alertType}]`)
      for (const bl of bqLines) {
        out.push(`> ${rewriteLineLinks(bl, sourceAbs, mdRelToId, unresolvedLinks, null)}`)
      }
      continue
    }

    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmed)
    if (imgMatch) {
      const caption = imgMatch[1].trim()
      const relImg = imgMatch[2].trim()
      const srcImgAbs = path.resolve(path.dirname(sourceAbs), relImg)
      if (!fs.existsSync(srcImgAbs)) {
        throw new Error(`Missing screenshot referenced by ${path.relative(KB_ROOT, sourceAbs)}: ${relImg}`)
      }
      const shotsRoot = path.join(KB_ROOT, 'assets', 'screenshots')
      const relFromShots = path.relative(shotsRoot, srcImgAbs).split(path.sep).join('/')
      const ext = path.extname(relFromShots).toLowerCase()
      const avifRel = ext === '.svg' ? relFromShots : relFromShots.replace(/\.[^.]+$/, '.avif')
      const destAbs = path.join(IMAGES_OUT, avifRel)
      const dims = ext === '.png' ? getPngDimensions(srcImgAbs) : { width: 1280, height: 800 }

      if (!imageTasks.has(destAbs)) {
        imageTasks.set(destAbs, { srcAbs: srcImgAbs, destAbs, ext, dims })
      }

      const publicUrl = `/docs/images/kb/${avifRel}`
      pageScreenshots.push({
        url: publicUrl,
        srcAbs: srcImgAbs,
        caption,
        width: dims.width,
        height: dims.height,
      })

      out.push(`![${caption}](${publicUrl})`)

      if (i + 1 < lines.length) {
        const nextTrim = lines[i + 1].trim()
        if (nextTrim.startsWith('*') && nextTrim.endsWith('*') && !nextTrim.startsWith('**')) {
          i++
        }
      }
      continue
    }

    out.push(
      rewriteLineLinks(
        line,
        sourceAbs,
        mdRelToId,
        unresolvedLinks,
        inRelatedSection ? relatedIds : null,
      ),
    )
  }

  const body = out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const fmLines = [
    '---',
    `id: ${pageId}`,
    `title: ${sanitizeFrontmatterValue(title)}`,
    `description: ${seoDescription}`,
  ]
  if (badge) {
    fmLines.push(`badge: ${badge}`)
  }
  fmLines.push('---', '', body, '')

  const wordCount = countWords(body)
  const readingMinutes = Math.max(1, Math.round(wordCount / 210))
  const { datePublished, dateModified } = getGitDates(sourceAbs)
  const slugIds = new Set([slugifyHeading(title, new Set())])
  const howToSteps = !isRoot && !isAreaIndex ? extractHowToSteps(body, slugIds) : []
  const faqItems =
    !isRoot && !isAreaIndex && areaDir === '11-fehlerbehebung-faq' ? extractFaqItems(body) : []

  const tags = buildPageTags({ title, areaDir, appliesTo, h2Headings })
  const canonicalPath = isRoot ? '/docs' : `/docs/${pageId}`
  const seoTitle = buildSeoTitle(sanitizeFrontmatterValue(title), isRoot)

  const preferredShot = pickPreferredShot(pageScreenshots)

  return {
    markdownFileContent: fmLines.join('\n'),
    seo: {
      id: pageId,
      kind: isRoot ? 'hub' : isAreaIndex ? 'collection' : 'article',
      canonicalPath,
      title: sanitizeFrontmatterValue(title),
      seoTitle,
      seoDescription,
      socialDescription,
      abstract: abstractText,
      categoryId: areaId,
      categoryTitle: areaTitle,
      appliesTo,
      tags,
      h2Headings: h2Headings.slice(0, 6),
      wordCount,
      readingMinutes,
      datePublished,
      dateModified,
      ogImage: `/docs/og/${pageId}.jpg`,
      ogImageAlt: `${sanitizeFrontmatterValue(title)} – QuixPOS Dokumentation`,
      screenshots: pageScreenshots.map(({ url, caption, width, height }) => ({
        url,
        caption,
        width,
        height,
      })),
      relatedIds: [...relatedIds].filter((rid) => rid !== pageId),
      howToSteps,
      faqItems,
      primaryShotSrcAbs: preferredShot?.srcAbs || null,
      primaryShotCaption: preferredShot?.caption || '',
    },
  }
}

function pickPreferredShot(screenshots) {
  if (!Array.isArray(screenshots) || screenshots.length === 0) return null
  const isDialog = (s) => path.basename(s.url).startsWith('dialog-')
  const isBigEnough = (s) => (s.width || 0) >= 500
  return (
    screenshots.find((s) => !isDialog(s) && isBigEnough(s)) ||
    screenshots.find((s) => isBigEnough(s)) ||
    screenshots.find((s) => !isDialog(s)) ||
    screenshots[0]
  )
}

/* ---------------------------------------------------------------------------
   Flat 1200x630 Open Graph / Twitter Card Generator (JPEG via sharp)
   Pure flat #0b1220, zero gradients, large typography, large embedded photo.
   --------------------------------------------------------------------------- */
function tokenizeForWrap(text, maxCharsPerLine) {
  const rawWords = String(text).split(/\s+/).filter(Boolean)
  const tokens = []
  for (const word of rawWords) {
    if (word.length <= maxCharsPerLine) {
      tokens.push({ text: word, joinNoSpace: false })
      continue
    }
    // Split long German compound / slash words on '-' or '/' keeping the separator attached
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

  // Add ellipsis if tokens remain beyond maxLines, trimming dangling conjunctions/punctuation
  if (consumedCount < tokens.length && lines.length > 0) {
    let last = lines[lines.length - 1]
    if (last.length > maxCharsPerLine - 1) {
      last = last.slice(0, maxCharsPerLine - 1).replace(/\s+\S*$/, '')
    }
    last = last
      .replace(/[,;:\-–—/(]+$/, '')
      .replace(/\s+(?:&|und|oder|per|für|mit|von|im|in|am|an|der|die|das|den|dem|des|ein|eine|einen|einem|sowie|als|zu|zum|zur)$/i, '')
      .replace(/[,;:\-–—/(]+$/, '')
      .trim()
    lines[lines.length - 1] = last + '…'
  }
  return lines
}

function computeShotLayout(origW, origH) {
  const margin = 24
  const maxRight = 1200 - margin // 1176
  const maxH = 630 - margin * 2 // 582

  // Tall vertical screenshots (e.g. 1280x2400 chat drawer crops):
  // take the content-rich top portion and fill almost the full card height
  if (origH > origW * 1.2) {
    const cropH = Math.min(origH, Math.round(origW * 1.12))
    const boxH = maxH
    const boxW = Math.min(560, Math.max(460, Math.round((boxH * origW) / cropH)))
    return {
      crop: { left: 0, top: 0, width: origW, height: cropH },
      boxX: maxRight - boxW,
      boxY: Math.round((630 - boxH) / 2),
      boxW,
      boxH,
    }
  }

  // Mild portrait / near-square screenshots: full height
  if (origH > origW) {
    const boxH = maxH
    const boxW = Math.min(620, Math.round((boxH * origW) / origH))
    return {
      crop: null,
      boxX: maxRight - boxW,
      boxY: Math.round((630 - boxH) / 2),
      boxW,
      boxH,
    }
  }

  // Landscape screenshots (16:10, 16:9, 4:3): huge right-hand preview, zero clipping
  const maxW = 768
  const aspect = origW / origH
  let boxW = maxW
  let boxH = Math.round(boxW / aspect)
  if (boxH > maxH) {
    boxH = maxH
    boxW = Math.round(boxH * aspect)
  }
  return {
    crop: null,
    boxX: maxRight - boxW,
    boxY: Math.round((630 - boxH) / 2),
    boxW,
    boxH,
  }
}

function buildOgCardSvg({ seo, shotLayout, logoInnerPaths }) {
  const title = seo.title
  const shortCat =
    seo.kind === 'hub'
      ? 'Dokumentation'
      : SHORT_CATEGORY_LABELS[seo.categoryId] || seo.categoryTitle

  const leftX = 36
  const rightStart = shotLayout ? shotLayout.boxX : 684
  const colWidth = rightStart - leftX - 30

  // Dynamic large title sizing based on available left column width & title length
  let titleFontSize
  if (colWidth >= 540) {
    titleFontSize = title.length > 56 ? 40 : title.length > 36 ? 44 : 50
  } else {
    titleFontSize = title.length > 60 ? 32 : title.length > 42 ? 36 : title.length > 26 ? 40 : 46
  }
  const titleCharsPerLine = Math.max(13, Math.floor(colWidth / (titleFontSize * 0.58)))
  const titleLines = wrapText(title, titleCharsPerLine, 4)
  const titleLineHeight = Math.round(titleFontSize * 1.18)

  const descFontSize = colWidth >= 540 ? 25 : 22
  const descCharsPerLine = Math.max(20, Math.floor(colWidth / (descFontSize * 0.55)))
  const descMaxLines = titleLines.length >= 4 ? 3 : 4
  const descLines = wrapText(seo.seoDescription, descCharsPerLine, descMaxLines)
  const descLineHeight = Math.round(descFontSize * 1.35)

  const titleStartY = titleLines.length >= 4 ? 168 : 188
  const descStartY = titleStartY + titleLines.length * titleLineHeight + 24

  let rightPanelSvg = ''
  if (shotLayout) {
    const { boxX, boxY, boxW, boxH } = shotLayout
    rightPanelSvg = `
      <rect x="${boxX - 2}" y="${boxY - 2}" width="${boxW + 4}" height="${boxH + 4}" rx="16" fill="none" stroke="#243247" stroke-width="2"/>
    `
  } else {
    const highlights = (seo.h2Headings.length > 0 ? seo.h2Headings : seo.tags).slice(0, 5)
    const bulletItems = highlights
      .map((h, idx) => {
        const y = 118 + idx * 92
        const shortH = wrapText(h, 28, 2)
        const tspans = shortH
          .map((l, li) => `<tspan x="738" dy="${li === 0 ? 0 : 30}">${escapeXml(l)}</tspan>`)
          .join('')
        return `
          <rect x="712" y="${y - 14}" width="10" height="10" rx="2" fill="#2dd4a8"/>
          <text x="738" y="${y}" font-family="Lato, DejaVu Sans, sans-serif" font-size="24" font-weight="600" fill="#e2e8f0">${tspans}</text>
        `
      })
      .join('')
    rightPanelSvg = `
      <rect x="684" y="24" width="492" height="582" rx="16" fill="#111c2e" stroke="#243247" stroke-width="2"/>
      ${bulletItems}
    `
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <clipPath id="left-col"><rect x="0" y="0" width="${rightStart - 16}" height="630"/></clipPath>
    </defs>

    <!-- Pure flat background (no gradients) -->
    <rect width="1200" height="630" fill="#0b1220"/>

    <g clip-path="url(#left-col)">
      <!-- Brand header -->
      <g transform="translate(${leftX}, 40) scale(0.20)">
        ${logoInnerPaths}
      </g>
      <text x="${leftX + 64}" y="76" font-family="Lato, DejaVu Sans, sans-serif" font-size="34" font-weight="800" fill="#ffffff">QuixPOS</text>
      <text x="${leftX + 218}" y="76" font-family="Lato, DejaVu Sans, sans-serif" font-size="34" font-weight="700" fill="#2dd4a8">Docs</text>

      <!-- Headline -->
      <text x="${leftX}" y="${titleStartY}" font-family="Lato, DejaVu Sans, sans-serif" font-size="${titleFontSize}" font-weight="800" fill="#ffffff">
        ${titleLines
          .map((l, idx) => `<tspan x="${leftX}" dy="${idx === 0 ? 0 : titleLineHeight}">${escapeXml(l)}</tspan>`)
          .join('')}
      </text>

      <!-- Description -->
      <text x="${leftX}" y="${descStartY}" font-family="Lato, DejaVu Sans, sans-serif" font-size="${descFontSize}" font-weight="400" fill="#cbd5e1">
        ${descLines
          .map((l, idx) => `<tspan x="${leftX}" dy="${idx === 0 ? 0 : descLineHeight}">${escapeXml(l)}</tspan>`)
          .join('')}
      </text>

      <!-- Flat category label -->
      <text x="${leftX}" y="582" font-family="Lato, DejaVu Sans, sans-serif" font-size="25" font-weight="700" fill="#2dd4a8">${escapeXml(shortCat)}</text>
    </g>

    ${rightPanelSvg}
  </svg>`
}

function loadLogoInnerPaths() {
  try {
    const svg = fs.readFileSync(LOGO_SVG_PATH, 'utf8')
    const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '')
    return inner
  } catch {
    return ''
  }
}

async function generateOgCards(allSeoRecords) {
  if (forceCleanOg && fs.existsSync(OG_OUT)) {
    fs.rmSync(OG_OUT, { recursive: true, force: true })
  }
  fs.mkdirSync(OG_OUT, { recursive: true })
  fs.mkdirSync(path.dirname(OG_CACHE_FILE), { recursive: true })

  let prevCache = {}
  if (!forceCleanOg && fs.existsSync(OG_CACHE_FILE)) {
    try {
      prevCache = JSON.parse(fs.readFileSync(OG_CACHE_FILE, 'utf8'))
    } catch {
      prevCache = {}
    }
  }

  const nextCache = {}
  const expectedFiles = new Set()
  const pending = []

  for (const seo of allSeoRecords) {
    const destAbs = path.join(OG_OUT, `${seo.id}.jpg`)
    expectedFiles.add(destAbs)

    let shotMtime = 0
    if (seo.primaryShotSrcAbs && fs.existsSync(seo.primaryShotSrcAbs)) {
      shotMtime = fs.statSync(seo.primaryShotSrcAbs).mtimeMs
    }

    const hashInput = JSON.stringify({
      v: OG_DESIGN_VERSION,
      id: seo.id,
      title: seo.title,
      cat: seo.categoryTitle,
      desc: seo.seoDescription,
      appliesTo: seo.appliesTo,
      h2: seo.h2Headings,
      mins: seo.readingMinutes,
      shot: seo.primaryShotSrcAbs || '',
      shotCap: seo.primaryShotCaption || '',
      shotMtime,
    })
    const hash = crypto.createHash('sha1').update(hashInput).digest('hex')
    nextCache[seo.id] = hash

    if (prevCache[seo.id] !== hash || !fs.existsSync(destAbs)) {
      pending.push({ seo, destAbs })
    }
  }

  // Prune stale OG cards
  let removedStale = 0
  for (const existing of collectFilesRecursive(OG_OUT)) {
    if (!expectedFiles.has(existing)) {
      fs.unlinkSync(existing)
      removedStale++
    }
  }

  if (pending.length > 0) {
    const logoInnerPaths = loadLogoInnerPaths()

    const concurrency = Math.max(
      2,
      Math.min(6, (os.availableParallelism ? os.availableParallelism() : os.cpus().length) || 4),
    )
    let cursor = 0

    const workers = Array.from({ length: Math.min(concurrency, pending.length) }, async () => {
      while (cursor < pending.length) {
        const { seo, destAbs } = pending[cursor++]
        const hasShot = Boolean(seo.primaryShotSrcAbs && fs.existsSync(seo.primaryShotSrcAbs))
        let shotLayout = null

        if (hasShot) {
          const meta = await sharp(seo.primaryShotSrcAbs).metadata()
          const origW = meta.width || 1920
          const origH = meta.height || 1200
          shotLayout = computeShotLayout(origW, origH)
        }

        const svgBuf = Buffer.from(buildOgCardSvg({ seo, shotLayout, logoInnerPaths }))

        if (shotLayout) {
          const { crop, boxX, boxY, boxW, boxH } = shotLayout
          const maskSvg = Buffer.from(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${boxW}" height="${boxH}"><rect width="${boxW}" height="${boxH}" rx="14" ry="14" fill="#fff"/></svg>`,
          )
          let pipeline = sharp(seo.primaryShotSrcAbs)
          if (crop) {
            pipeline = pipeline.extract(crop)
          }
          const shotBuf = await pipeline
            .resize(boxW, boxH, { fit: 'cover', position: 'top' })
            .composite([{ input: maskSvg, blend: 'dest-in' }])
            .png()
            .toBuffer()

          await sharp(svgBuf)
            .composite([{ input: shotBuf, left: boxX, top: boxY }])
            .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
            .toFile(destAbs)
        } else {
          await sharp(svgBuf)
            .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
            .toFile(destAbs)
        }
      }
    })

    await Promise.all(workers)
  }

  fs.writeFileSync(OG_CACHE_FILE, JSON.stringify(nextCache, null, 2) + '\n', 'utf8')
  return { total: allSeoRecords.length, generated: pending.length, removedStale }
}

/* ---------------------------------------------------------------------------
   AVIF Screenshot Conversion
   --------------------------------------------------------------------------- */
function collectFilesRecursive(dir) {
  const results = []
  if (!fs.existsSync(dir)) return results
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) results.push(...collectFilesRecursive(full))
    else if (entry.isFile()) results.push(full)
  }
  return results
}

function pruneEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const full = path.join(dir, entry.name)
      pruneEmptyDirs(full)
      if (fs.readdirSync(full).length === 0) {
        fs.rmdirSync(full)
      }
    }
  }
}

async function convertImages(imageTasks) {
  if (forceCleanImages && fs.existsSync(IMAGES_ROOT)) {
    fs.rmSync(IMAGES_ROOT, { recursive: true, force: true })
  }

  if (fs.existsSync(IMAGES_ROOT)) {
    for (const entry of fs.readdirSync(IMAGES_ROOT, { withFileTypes: true })) {
      if (entry.name !== 'kb') {
        fs.rmSync(path.join(IMAGES_ROOT, entry.name), { recursive: true, force: true })
      }
    }
  }

  fs.mkdirSync(IMAGES_OUT, { recursive: true })

  let removedStale = 0
  for (const existing of collectFilesRecursive(IMAGES_OUT)) {
    if (!imageTasks.has(existing)) {
      fs.unlinkSync(existing)
      removedStale++
    }
  }
  pruneEmptyDirs(IMAGES_OUT)

  const pending = []
  for (const task of imageTasks.values()) {
    let needs = !fs.existsSync(task.destAbs)
    if (!needs) {
      try {
        needs = fs.statSync(task.srcAbs).mtimeMs > fs.statSync(task.destAbs).mtimeMs
      } catch {
        needs = true
      }
    }
    if (needs) pending.push(task)
  }

  if (pending.length === 0) {
    return { total: imageTasks.size, converted: 0, removedStale }
  }

  sharp.concurrency(1)
  const concurrency = Math.max(
    2,
    Math.min(6, (os.availableParallelism ? os.availableParallelism() : os.cpus().length) || 4),
  )
  let cursor = 0
  let completed = 0

  const workers = Array.from({ length: Math.min(concurrency, pending.length) }, async () => {
    while (cursor < pending.length) {
      const task = pending[cursor++]
      fs.mkdirSync(path.dirname(task.destAbs), { recursive: true })
      if (task.ext === '.svg') {
        fs.copyFileSync(task.srcAbs, task.destAbs)
      } else {
        await sharp(task.srcAbs)
          .avif({ quality: 82, effort: 4 })
          .toFile(task.destAbs)
      }
      completed++
      if (completed % 25 === 0 || completed === pending.length) {
        console.log(`[sync-kb-docs] Converted ${completed}/${pending.length} screenshots to AVIF...`)
      }
    }
  })

  await Promise.all(workers)
  return { total: imageTasks.size, converted: pending.length, removedStale }
}

async function runOgOnlyFromManifest() {
  const startMs = Date.now()
  if (!fs.existsSync(SEO_DATA_OUT)) {
    console.error('[sync-kb-docs] Error: docs-seo.generated.json not found.')
    process.exit(1)
  }
  const manifest = JSON.parse(fs.readFileSync(SEO_DATA_OUT, 'utf8'))
  const records = Object.values(manifest.pages || {})
  const areaFirstShot = new Map()

  for (const rec of records) {
    const shot = pickPreferredShot(rec.screenshots)
    if (shot) {
      const abs = path.join(ROOT, 'public', shot.url.replace(/^\/+/, ''))
      if (fs.existsSync(abs)) {
        rec.primaryShotSrcAbs = abs
        rec.primaryShotCaption = shot.caption || ''
        if (!areaFirstShot.has(rec.categoryId)) {
          areaFirstShot.set(rec.categoryId, { srcAbs: abs, caption: shot.caption || '' })
        }
      }
    }
  }

  for (const rec of records) {
    if (!rec.primaryShotSrcAbs && rec.kind === 'collection' && areaFirstShot.has(rec.categoryId)) {
      const rep = areaFirstShot.get(rec.categoryId)
      rec.primaryShotSrcAbs = rep.srcAbs
      rec.primaryShotCaption = rep.caption
    }
  }

  const hub = records.find((r) => r.kind === 'hub')
  const heroPosShot = path.join(IMAGES_OUT, 'android', 'pos-idle.avif')
  if (hub && !hub.primaryShotSrcAbs && fs.existsSync(heroPosShot)) {
    hub.primaryShotSrcAbs = heroPosShot
    hub.primaryShotCaption = 'QuixPOS Android-Kasse & QuixPOS Mgmt'
  }

  const ogStats = await generateOgCards(records)
  const elapsed = ((Date.now() - startMs) / 1000).toFixed(2)
  console.log(
    `[sync-kb-docs] OG-only: regenerated ${ogStats.generated}/${ogStats.total} cards (${ogStats.removedStale} stale removed) in ${elapsed}s`,
  )
}

/* ---------------------------------------------------------------------------
   Main Entry Point
   --------------------------------------------------------------------------- */
async function main() {
  if (ogOnly) {
    await runOgOnlyFromManifest()
    return
  }
  const startMs = Date.now()
  const taxonomyPath = path.join(KB_ROOT, '_meta', 'TAXONOMY.json')
  const taxonomy = JSON.parse(fs.readFileSync(taxonomyPath, 'utf8'))
  const mdRelToId = buildRouteMap(taxonomy)

  const imageTasks = new Map()
  const unresolvedLinks = []
  const orderedSeoRecords = []
  const areaChildLists = new Map()
  const areaFirstShot = new Map()

  fs.rmSync(CONTENT_OUT, { recursive: true, force: true })
  fs.mkdirSync(CONTENT_OUT, { recursive: true })

  fs.writeFileSync(
    path.join(CONTENT_OUT, 'README.txt'),
    [
      'AUTO-GENERATED DOCUMENTATION — DO NOT EDIT MANUALLY.',
      `Source: ${KB_ROOT}`,
      'Regenerate with: npm run sync-docs',
      '',
    ].join('\n'),
    'utf8',
  )

  let pagesWritten = 0
  let rootSeoRef = null

  for (let areaIdx = 0; areaIdx < taxonomy.areas.length; areaIdx++) {
    const area = taxonomy.areas[areaIdx]
    const areaOutDir = path.join(CONTENT_OUT, area.dir)
    fs.mkdirSync(areaOutDir, { recursive: true })

    const areaId = areaIdFromDir(area.dir)
    fs.writeFileSync(
      path.join(areaOutDir, '_category.json'),
      JSON.stringify(
        {
          id: areaId,
          title: area.title,
          icon: CATEGORY_ICONS[area.dir] || '📄',
        },
        null,
        2,
      ) + '\n',
      'utf8',
    )

    let sortCounter = 0

    // Ebene-1 Root Index (first page under 01-erste-schritte so /docs lands on it)
    if (areaIdx === 0) {
      const rootAbs = path.join(KB_ROOT, 'INDEX.md')
      const res = transformKbDoc({
        sourceAbs: rootAbs,
        areaDir: area.dir,
        areaId,
        areaTitle: area.title,
        pageId: mdRelToId.get('INDEX.md'),
        badge: 'Start',
        isRoot: true,
        isAreaIndex: false,
        mdRelToId,
        imageTasks,
        unresolvedLinks,
      })
      fs.writeFileSync(
        path.join(areaOutDir, `${String(sortCounter++).padStart(2, '0')}-uebersicht.md`),
        res.markdownFileContent,
        'utf8',
      )
      rootSeoRef = res.seo
      orderedSeoRecords.push(res.seo)
      pagesWritten++
    }

    // Ebene-2 Area Overview
    const areaIndexAbs = path.join(KB_ROOT, area.dir, 'INDEX.md')
    const areaIndexId = mdRelToId.get(`${area.dir}/INDEX.md`)
    const areaRes = transformKbDoc({
      sourceAbs: areaIndexAbs,
      areaDir: area.dir,
      areaId,
      areaTitle: area.title,
      pageId: areaIndexId,
      badge: 'Übersicht',
      isRoot: false,
      isAreaIndex: true,
      mdRelToId,
      imageTasks,
      unresolvedLinks,
    })
    fs.writeFileSync(
      path.join(areaOutDir, `${String(sortCounter++).padStart(2, '0')}-${areaIndexId}.md`),
      areaRes.markdownFileContent,
      'utf8',
    )
    orderedSeoRecords.push(areaRes.seo)
    pagesWritten++

    const childItems = []

    // Ebene-3 Detail Topics
    for (const doc of area.docs) {
      const docRel = `${area.dir}/${doc.slug}.md`
      const docAbs = path.join(KB_ROOT, docRel)
      const docId = mdRelToId.get(docRel)
      const docRes = transformKbDoc({
        sourceAbs: docAbs,
        areaDir: area.dir,
        areaId,
        areaTitle: area.title,
        pageId: docId,
        badge: undefined,
        isRoot: false,
        isAreaIndex: false,
        mdRelToId,
        imageTasks,
        unresolvedLinks,
      })
      fs.writeFileSync(
        path.join(areaOutDir, `${String(sortCounter++).padStart(2, '0')}-${docId}.md`),
        docRes.markdownFileContent,
        'utf8',
      )
      orderedSeoRecords.push(docRes.seo)
      pagesWritten++

      childItems.push({
        id: docRes.seo.id,
        title: docRes.seo.title,
        description: docRes.seo.seoDescription,
        url: docRes.seo.canonicalPath,
      })

      if (!areaFirstShot.has(areaId) && docRes.seo.primaryShotSrcAbs) {
        areaFirstShot.set(areaId, {
          srcAbs: docRes.seo.primaryShotSrcAbs,
          caption: docRes.seo.primaryShotCaption,
        })
      }
    }

    // Give each area overview a representative hero screenshot on its OG card if available
    if (!areaRes.seo.primaryShotSrcAbs && areaFirstShot.has(areaId)) {
      const rep = areaFirstShot.get(areaId)
      areaRes.seo.primaryShotSrcAbs = rep.srcAbs
      areaRes.seo.primaryShotCaption = rep.caption
    }

    areaChildLists.set(areaIndexId, childItems)
  }

  if (unresolvedLinks.length > 0) {
    console.error('[sync-kb-docs] Unresolved internal KB links detected:')
    for (const u of unresolvedLinks) {
      console.error(`  - ${u.from}: (${u.href}) -> ${u.targetRel}`)
    }
    process.exit(1)
  }

  // Give root hub a strong hero screenshot (QuixPOS POS idle screen)
  const heroPosShot = path.join(KB_ROOT, 'assets', 'screenshots', 'android', 'pos-idle.png')
  if (rootSeoRef && fs.existsSync(heroPosShot)) {
    rootSeoRef.primaryShotSrcAbs = heroPosShot
    rootSeoRef.primaryShotCaption = 'QuixPOS Android-Kasse & QuixPOS Mgmt'
  }

  // Attach ItemList children for hub & area collection pages + sequential prev/next IDs
  const hubItems = taxonomy.areas.map((a) => {
    const aId = areaIdFromDir(a.dir)
    const rec = orderedSeoRecords.find((r) => r.id === aId)
    return {
      id: aId,
      title: rec?.title || a.title,
      description: rec?.seoDescription || '',
      url: `/docs/${aId}`,
    }
  })

  for (let idx = 0; idx < orderedSeoRecords.length; idx++) {
    const rec = orderedSeoRecords[idx]
    rec.prevId = idx > 0 ? orderedSeoRecords[idx - 1].id : null
    rec.nextId = idx < orderedSeoRecords.length - 1 ? orderedSeoRecords[idx + 1].id : null
    if (rec.kind === 'hub') {
      rec.collectionItems = hubItems
    } else if (rec.kind === 'collection') {
      rec.collectionItems = areaChildLists.get(rec.id) || []
    } else {
      rec.collectionItems = []
    }
  }

  const [imgStats, ogStats] = await Promise.all([
    convertImages(imageTasks),
    generateOgCards(orderedSeoRecords),
  ])

  // Strip build-only local filesystem paths before serializing JSON for Vite/SSR bundle
  const pagesMap = {}
  for (const rec of orderedSeoRecords) {
    const { primaryShotSrcAbs, primaryShotCaption, ...clean } = rec
    pagesMap[clean.id] = clean
  }

  fs.writeFileSync(
    SEO_DATA_OUT,
    JSON.stringify(
      {
        version: 1,
        generatedAt: new Date().toISOString().split('T')[0],
        pages: pagesMap,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  )

  const elapsed = ((Date.now() - startMs) / 1000).toFixed(2)
  console.log(`[sync-kb-docs] Source: ${KB_ROOT}`)
  console.log(
    `[sync-kb-docs] Generated ${taxonomy.areas.length} categories, ${pagesWritten} Markdown pages, and src/docs/docs-seo.generated.json`,
  )
  console.log(
    `[sync-kb-docs] Screenshots: ${imgStats.total} unique AVIFs (${imgStats.converted} converted, ${imgStats.removedStale} stale removed)`,
  )
  console.log(
    `[sync-kb-docs] OG/Twitter cards (1200x630): ${ogStats.total} JPEGs (${ogStats.generated} generated, ${ogStats.removedStale} stale removed) in ${elapsed}s`,
  )
}

main().catch((err) => {
  console.error('[sync-kb-docs] Fatal error:', err)
  process.exit(1)
})
