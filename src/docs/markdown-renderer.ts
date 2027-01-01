import { renderFlowchart } from './render-flowchart'

export interface TocItem {
  id: string
  text: string
  level: number
}

export interface RenderResult {
  html: string
  toc: TocItem[]
}

function applyPosSmallCapsToHtml(html: string): string {
  const parts = html.split(/(<code\b[^>]*>[\s\S]*?<\/code>|<kbd\b[^>]*>[\s\S]*?<\/kbd>|<[^>]+>)/g)
  return parts
    .map((part) => {
      if (part.startsWith('<')) return part
      return part.replace(/(?<!\/)(Quix)?POS(?![A-Za-z])/g, (_, prefix = '') => {
        return `${prefix}<span class="pos-sc">POS</span>`
      })
    })
    .join('')
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function sanitizeHref(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return '#'
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed)
  ) {
    return trimmed
  }
  return '#'
}

function sanitizeImageSrc(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  return ''
}

function stripInlineSyntax(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim()
}

function slugify(text: string, usedIds: Set<string>): string {
  const base =
    stripInlineSyntax(text)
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

function makeShotAnchor(cleanUrl: string, usedIds: Set<string>): string {
  const rawFile = (cleanUrl.split('?')[0].split('#')[0].split('/').pop() || 'screenshot')
    .replace(/\.[a-z0-9]+$/i, '')
  const stem =
    rawFile
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'screenshot'
  const base = `shot-${stem}`
  let id = base
  let n = 2
  while (usedIds.has(id)) {
    id = `${base}-${n++}`
  }
  usedIds.add(id)
  return id
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim()
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1)
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1)
  const cells: string[] = []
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

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed.includes('|')) return false
  const cells = splitTableRow(trimmed)
  return cells.length >= 2 && cells.every((c) => /^:?-{3,}:?$/.test(c))
}

function renderImageFigure(
  rawCaption: string,
  rawUrl: string,
  rawAttrs?: string,
  isFirstImage = false,
  usedIds: Set<string> = new Set(),
): { html: string; isKb: boolean } {
  let cleanUrl = rawUrl.trim()
  let cleanCaption = rawCaption.trim()
  let width = ''

  const urlWidthMatch = cleanUrl.match(/\s+=\s*(\d+(?:%|px)?)(?:x\d*)?$/)
  if (urlWidthMatch) {
    width = urlWidthMatch[1]
    cleanUrl = cleanUrl.replace(/\s+=\s*(\d+(?:%|px)?)(?:x\d*)?$/, '').trim()
  }

  if (!width && rawAttrs) {
    const attrMatch = rawAttrs.match(/(?:width[=:]\s*["']?|(?:\b))(\d+(?:%|px)?)(?:["']?|$)/i)
    if (attrMatch) {
      width = attrMatch[1]
    }
  }

  if (!width && cleanCaption.includes('|')) {
    const parts = cleanCaption.split('|')
    const last = parts[parts.length - 1].trim()
    if (/^\d+(?:%|px)?$/.test(last)) {
      width = last
      cleanCaption = parts.slice(0, -1).join('|').trim()
    }
  }

  if (width && /^\d+$/.test(width)) {
    width = `${width}px`
  }

  cleanUrl = sanitizeImageSrc(cleanUrl)
  if (!cleanUrl) {
    return { html: escapeHtml(cleanCaption), isKb: false }
  }

  const filename = cleanUrl.split('/').pop() || ''
  const isKbImage = cleanUrl.startsWith('/docs/images/kb/')
  const isWindowShot =
    cleanUrl.startsWith('/docs/images/kb/windows/') ||
    (cleanUrl.startsWith('/docs/images/kb/telegram/') && !filename.startsWith('tg-09-')) ||
    cleanUrl.startsWith('/docs/images/kb/promo/mobile-390x844/')
  const isPosMultiImage = !isKbImage && cleanUrl.includes('/docs/images/') && !filename.startsWith('quixpos-')

  const deviceSwitcherHtml = isPosMultiImage
    ? `
      <div class="device-switch-bar">
        <div class="device-switch-group">
          <span class="device-switch-label">Gerät:</span>
          <div class="device-segmented-control" role="group" aria-label="Gerätegröße">
            <button type="button" class="device-btn" data-device-btn="phone" data-img-name="${escapeHtml(filename)}">📱 Phone</button>
            <button type="button" class="device-btn" data-device-btn="tab-small" data-img-name="${escapeHtml(filename)}">📲 Tab klein</button>
            <button type="button" class="device-btn active" data-device-btn="tab-big" data-img-name="${escapeHtml(filename)}">💻 Tab groß</button>
          </div>
        </div>
        <div class="device-switch-group">
          <span class="device-switch-label">Format:</span>
          <div class="device-segmented-control" role="group" aria-label="Ausrichtung">
            <button type="button" class="device-btn active" data-orient-btn="landscape" data-img-name="${escapeHtml(filename)}">📐 Quer</button>
            <button type="button" class="device-btn" data-orient-btn="portrait" data-img-name="${escapeHtml(filename)}">📱 Hoch</button>
          </div>
        </div>
      </div>
    `
    : ''

  const styleWrapper = width ? ` style="max-width: ${escapeHtml(width)}; margin: 0 auto;"` : ''
  const styleCaption = width ? ` style="max-width: ${escapeHtml(width)}; margin: 0.75rem auto 0 auto; text-align: center;"` : ''
  const figureClass = isKbImage
    ? isWindowShot
      ? 'docs-figure is-kb-shot is-window-shot'
      : 'docs-figure is-kb-shot'
    : isPosMultiImage
      ? 'docs-figure'
      : 'docs-figure is-standalone'

  const loadingAttr = isFirstImage ? 'fetchpriority="high"' : 'loading="lazy"'
  const anchorId = makeShotAnchor(cleanUrl, usedIds)
  const anchorLabel = `Direktlink zur vergrößerten Ansicht: ${cleanCaption || filename}`
  const anchorLinkHtml = `<a href="#${escapeHtml(anchorId)}" class="docs-shot-anchor" data-shot-anchor-link="${escapeHtml(anchorId)}" aria-label="${escapeHtml(anchorLabel)}" title="Direktlink zur vergrößerten Ansicht">#</a>`

  const html = `
    <figure id="${escapeHtml(anchorId)}" class="${figureClass}"${isPosMultiImage ? ` data-figure-container data-image-name="${escapeHtml(filename)}"` : ''}>
      ${deviceSwitcherHtml}
      <button type="button" class="docs-img-wrapper"${styleWrapper} data-lightbox-src="${escapeHtml(cleanUrl)}" data-lightbox-anchor="${escapeHtml(anchorId)}" data-caption="${escapeHtml(cleanCaption)}" aria-label="Ansicht vergrößern: ${escapeHtml(cleanCaption || filename)}">
        <img src="${escapeHtml(cleanUrl)}" alt="${escapeHtml(cleanCaption)}" ${loadingAttr} decoding="async" class="docs-img" />
        <span class="docs-img-overlay" aria-hidden="true">
          <span class="zoom-icon">🔍</span>
          <span class="zoom-text">Vergrößern</span>
        </span>
      </button>
      ${cleanCaption ? `<figcaption class="docs-figcaption"${styleCaption}><span class="docs-figcaption-text">${escapeHtml(cleanCaption)}</span>${anchorLinkHtml}</figcaption>` : `<figcaption class="docs-figcaption docs-figcaption-anchor-only"${styleCaption}>${anchorLinkHtml}</figcaption>`}
    </figure>
  `

  return { html, isKb: isKbImage }
}

function formatEmphasis(escaped: string): string {
  let s = escaped
  s = s.replace(/\*\*\*([^*\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>')
  s = s.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>')
  return s
}

function formatInline(raw: string, _usedIds: Set<string> = new Set()): string {
  const tokens: string[] = []
  const pushToken = (html: string) => {
    const idx = tokens.length
    tokens.push(html)
    return `\u0000T${idx}\u0000`
  }

  let text = raw

  // 1. Protect inline code FIRST so *, _, and <...> inside code are never altered
  text = text.replace(/`([^`]+)`/g, (_, code) => {
    return pushToken(`<code class="inline-code">${escapeHtml(code)}</code>`)
  })

  // 2. Protect inline images (valid inline <img> inside paragraphs; standalone image lines use renderImageFigure)
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)(?:\{([^}]+)\})?/g, (_, cap, url, attrs) => {
    let cleanUrl = url.trim()
    let cleanCap = cap.trim()
    let width = ''
    const urlWidthMatch = cleanUrl.match(/\s+=\s*(\d+(?:%|px)?)(?:x\d*)?$/)
    if (urlWidthMatch) {
      width = urlWidthMatch[1]
      cleanUrl = cleanUrl.replace(/\s+=\s*(\d+(?:%|px)?)(?:x\d*)?$/, '').trim()
    }
    if (!width && attrs) {
      const attrMatch = attrs.match(/(?:width[=:]\s*["']?|(?:\b))(\d+(?:%|px)?)(?:["']?|$)/i)
      if (attrMatch) width = attrMatch[1]
    }
    if (!width && cleanCap.includes('|')) {
      const parts = cleanCap.split('|')
      const last = parts[parts.length - 1].trim()
      if (/^\d+(?:%|px)?$/.test(last)) {
        width = last
        cleanCap = parts.slice(0, -1).join('|').trim()
      }
    }
    if (width && /^\d+$/.test(width)) width = `${width}px`
    const safeSrc = sanitizeImageSrc(cleanUrl)
    if (!safeSrc) return pushToken(escapeHtml(cleanCap))
    const styleAttr = width ? ` style="max-width: ${escapeHtml(width)};"` : ''
    return pushToken(
      `<img src="${escapeHtml(safeSrc)}" alt="${escapeHtml(cleanCap)}" loading="lazy" decoding="async" class="md-inline-img"${styleAttr} />`,
    )
  })

  // 3. Protect keyboard badges
  text = text.replace(/\[kbd:([^\]]+)\]/g, (_, k) => pushToken(`<kbd class="kbd">${escapeHtml(k)}</kbd>`))
  text = text.replace(/<kbd>([^<]+)<\/kbd>/g, (_, k) => pushToken(`<kbd class="kbd">${escapeHtml(k)}</kbd>`))

  // 4. Protect custom badges [badge:label:color]
  text = text.replace(/\[badge:([^:\]]+)(?::([^\]]*))?\]/g, (_, label, color) => {
    const safeColor = color ? color.replace(/[^a-z0-9-]/gi, '') : 'default'
    return pushToken(`<span class="badge badge-${safeColor}">${escapeHtml(label)}</span>`)
  })

  // 5. Protect links [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const rawUrl = url.trim()
    const isInternalBugs = /^https:\/\/quixpos\.com\/bugs\/?$/i.test(rawUrl)
    const trimmedUrl = sanitizeHref(isInternalBugs ? '/bugs' : rawUrl)
    const isExt = /^https?:\/\//i.test(trimmedUrl)
    const target = isExt ? ' target="_blank" rel="noopener noreferrer"' : ''
    const isPosApk =
      /^https:\/\/pos(?:demo)?\.quixpos\.com\/(?:(?:release|candidate|snapshot)\/)?(?:QuixPOS-[^/]+\.apk|quixpos-latest\.apk|android-apk\.json)$/i.test(
        trimmedUrl,
      )
    const apkAttr = isPosApk ? ' data-pos-apk-link="https://pos.quixpos.com"' : ''
    const formattedLabel = formatEmphasis(escapeHtml(label))
    return pushToken(
      `<a href="${escapeHtml(trimmedUrl)}" class="docs-link"${target}${apkAttr}>${formattedLabel}${isExt ? ' ↗' : ''}</a>`,
    )
  })

  // 6. Escape remaining prose and apply bold/italic
  text = formatEmphasis(escapeHtml(text))

  // 7. Restore tokens (loop twice in case a link contained an inline-code token)
  for (let pass = 0; pass < 2; pass++) {
    text = text.replace(/\u0000T(\d+)\u0000/g, (_, i) => tokens[Number(i)])
  }

  return applyPosSmallCapsToHtml(text)
}

function parseList(lines: string[], startIdx: number, usedIds: Set<string>): { html: string; nextIndex: number } {
  const firstMatch = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(lines[startIdx])!
  const baseIndent = firstMatch[1].length
  const isOrdered = /\d+\./.test(firstMatch[2])
  const startNum = isOrdered ? parseInt(firstMatch[2], 10) : 1
  const tag = isOrdered ? 'ol' : 'ul'
  const startAttr = isOrdered && startNum !== 1 ? ` start="${startNum}"` : ''

  const items: string[] = []
  let i = startIdx

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      let peek = i + 1
      while (peek < lines.length && !lines[peek].trim()) peek++
      if (peek < lines.length) {
        const pm = /^(\s*)([-*+]|\d+\.)\s+/.exec(lines[peek])
        if (pm && pm[1].length === baseIndent && /\d+\./.test(pm[2]) === isOrdered) {
          i = peek
          continue
        }
      }
      break
    }

    const m = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(line)
    if (!m) break
    const indent = m[1].length
    const itemOrdered = /\d+\./.test(m[2])

    if (indent < baseIndent) break
    if (indent === baseIndent && itemOrdered !== isOrdered) break

    if (indent > baseIndent) {
      const nested = parseList(lines, i, usedIds)
      if (items.length > 0) {
        items[items.length - 1] = items[items.length - 1].replace(/<\/li>$/, `\n${nested.html}</li>`)
      }
      i = nested.nextIndex
      continue
    }

    let rawContent = m[3].trim()
    let prefixHtml = ''
    if (rawContent.startsWith('[ ] ')) {
      prefixHtml = '<input type="checkbox" disabled class="task-checkbox" /> '
      rawContent = rawContent.slice(4)
    } else if (rawContent.startsWith('[x] ') || rawContent.startsWith('[X] ')) {
      prefixHtml = '<input type="checkbox" checked disabled class="task-checkbox" /> '
      rawContent = rawContent.slice(4)
    }

    let itemHtml = `${prefixHtml}${formatInline(rawContent, usedIds)}`
    i++

    while (i < lines.length) {
      const next = lines[i]
      if (!next.trim()) break
      const nm = /^(\s*)([-*+]|\d+\.)\s+/.exec(next)
      if (nm) {
        if (nm[1].length > baseIndent) {
          const nested = parseList(lines, i, usedIds)
          itemHtml += `\n${nested.html}`
          i = nested.nextIndex
          continue
        }
        break
      }
      const leadSpaces = (next.match(/^(\s*)/) || ['', ''])[1].length
      if (leadSpaces > baseIndent) {
        itemHtml += ' ' + formatInline(next.trim(), usedIds)
        i++
      } else {
        break
      }
    }

    items.push(`<li>${itemHtml}</li>`)
  }

  return {
    html: `<${tag} class="docs-list"${startAttr}>\n${items.join('\n')}\n</${tag}>`,
    nextIndex: i,
  }
}

export function renderMarkdown(markdown: string): RenderResult {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const toc: TocItem[] = []
  const usedIds = new Set<string>()
  const output: string[] = []
  let renderedImgCount = 0

  let i = 0
  while (i < lines.length) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed || /^<!--[\s\S]*?-->$/.test(trimmed)) {
      i++
      continue
    }

    // Fenced code blocks & Mermaid diagrams
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      if (i < lines.length) i++

      if (lang === 'mermaid') {
        let diagramSvg: string
        try {
          diagramSvg = renderFlowchart(codeLines.join('\n'))
        } catch {
          diagramSvg = `<pre>${escapeHtml(codeLines.join('\n'))}</pre>`
        }
        output.push(`<div class="mermaid-block">${diagramSvg}</div>`)
      } else {
        const codeText = escapeHtml(codeLines.join('\n'))
        output.push(`
          <div class="code-block">
            ${lang ? `<div class="code-header"><span>${escapeHtml(lang)}</span></div>` : ''}
            <pre role="region" aria-label="Codebeispiel" tabindex="0"><code class="language-${escapeHtml(lang || 'text')}">${codeText}</code></pre>
          </div>
        `)
      }
      continue
    }

    // Callouts & Blockquotes
    if (trimmed.startsWith('>')) {
      let blockquoteType: 'note' | 'tip' | 'important' | 'warning' | 'caution' | 'quote' = 'quote'
      const bqLines: string[] = []

      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const q = lines[i].trim().replace(/^>\s?/, '')
        if (bqLines.length === 0 && blockquoteType === 'quote') {
          if (q.startsWith('[!NOTE]')) {
            blockquoteType = 'note'
            i++
            continue
          }
          if (q.startsWith('[!TIP]')) {
            blockquoteType = 'tip'
            i++
            continue
          }
          if (q.startsWith('[!IMPORTANT]')) {
            blockquoteType = 'important'
            i++
            continue
          }
          if (q.startsWith('[!WARNING]')) {
            blockquoteType = 'warning'
            i++
            continue
          }
          if (q.startsWith('[!CAUTION]')) {
            blockquoteType = 'caution'
            i++
            continue
          }
        }
        bqLines.push(q)
        i++
      }

      const innerHtml = bqLines.map((l) => formatInline(l, usedIds)).join('<br/>')
      if (blockquoteType === 'quote') {
        output.push(`<blockquote><p>${innerHtml}</p></blockquote>`)
      } else {
        const meta: Record<string, { title: string; icon: string }> = {
          note: { title: 'Überblick & Hinweis', icon: 'ℹ️' },
          tip: { title: 'Tipp', icon: '💡' },
          important: { title: 'Wichtig', icon: '📌' },
          warning: { title: 'Achtung', icon: '⚠️' },
          caution: { title: 'Vorsicht', icon: '🛑' },
        }
        const { title, icon } = meta[blockquoteType]
        output.push(`
          <div class="callout callout-${blockquoteType}">
            <div class="callout-header">
              <span class="callout-icon" aria-hidden="true">${icon}</span>
              <span class="callout-title">${title}</span>
            </div>
            <div class="callout-body">${innerHtml}</div>
          </div>
        `)
      }
      continue
    }

    // Tables
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i])
      const alignments = splitTableRow(lines[i + 1]).map((cell) => {
        const c = cell.trim()
        if (c.startsWith(':') && c.endsWith(':')) return 'center'
        if (c.endsWith(':')) return 'right'
        return 'left'
      })
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim().length > 0) {
        rows.push(splitTableRow(lines[i]))
        i++
      }

      const alignAttr = (idx: number) =>
        alignments[idx] && alignments[idx] !== 'left' ? ` style="text-align: ${alignments[idx]}"` : ''

      const thead = `<thead><tr>${headers.map((h, idx) => `<th scope="col"${alignAttr(idx)}>${formatInline(h, usedIds)}</th>`).join('')}</tr></thead>`
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${headers.map((_, idx) => `<td${alignAttr(idx)}>${formatInline(r[idx] ?? '', usedIds)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`

      output.push(
        `<div class="table-container" tabindex="0" role="region" aria-label="Datentabelle"><table class="docs-table">${thead}${tbody}</table></div>`,
      )
      continue
    }

    // Horizontal rule
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      output.push('<hr class="docs-hr" />')
      i++
      continue
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(rawLine)
    if (headingMatch) {
      const level = headingMatch[1].length
      const title = headingMatch[2].trim()
      const id = slugify(title, usedIds)
      if (level === 2 || level === 3) {
        toc.push({ id, text: stripInlineSyntax(title), level })
      }
      output.push(`
        <h${level} id="${escapeHtml(id)}" class="heading-${level}">
          <a href="#${escapeHtml(id)}" class="anchor-link" aria-hidden="true">#</a>
          <span>${formatInline(title, usedIds)}</span>
        </h${level}>
      `)
      i++
      continue
    }

    // Standalone image runs (group 2+ consecutive KB screenshots into a clean 2-column grid)
    const singleImgRe = /^!\[([^\]]*)\]\(([^)]+)\)(?:\{([^}]+)\})?$/
    if (singleImgRe.test(trimmed)) {
      const figures: Array<{ html: string; isKb: boolean }> = []
      while (i < lines.length) {
        const t = lines[i].trim()
        if (!t) {
          let peek = i + 1
          while (peek < lines.length && !lines[peek].trim()) peek++
          if (peek < lines.length && singleImgRe.test(lines[peek].trim())) {
            i = peek
            continue
          }
          break
        }
        const im = singleImgRe.exec(t)
        if (!im) break
        figures.push(renderImageFigure(im[1], im[2], im[3], renderedImgCount === 0, usedIds))
        renderedImgCount++
        i++
      }

      if (figures.length >= 2 && figures.every((f) => f.isKb)) {
        output.push(`<div class="docs-shot-grid">${figures.map((f) => f.html).join('\n')}</div>`)
      } else {
        output.push(figures.map((f) => f.html).join('\n'))
      }
      continue
    }

    // Nested unordered / ordered lists
    if (/^(\s*)([-*+]|\d+\.)\s+/.test(rawLine)) {
      const { html, nextIndex } = parseList(lines, i, usedIds)
      output.push(html)
      i = nextIndex
      continue
    }

    // Badge row line (`[badge:...] [badge:...]`)
    if (/^(?:\[badge:[^\]]+\]\s*)+$/.test(trimmed)) {
      output.push(`<div class="docs-badge-row">${formatInline(trimmed, usedIds)}</div>`)
      i++
      continue
    }

    // Regular paragraph
    output.push(`<p class="docs-paragraph">${formatInline(trimmed, usedIds)}</p>`)
    i++
  }

  return {
    html: output.join('\n'),
    toc,
  }
}
