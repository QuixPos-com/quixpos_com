import type { ComponentChildren } from 'preact'

export function Pos() {
  return <span class="pos-sc">POS</span>
}

export function renderPosSmallCaps(text: string): ComponentChildren {
  const regex = /(?<!\/)(Quix)?POS(?![A-Za-z])/g
  const nodes: ComponentChildren[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    const prefix = match[1] ?? ''
    const posStart = match.index + prefix.length
    if (posStart > lastIndex) {
      nodes.push(text.slice(lastIndex, posStart))
    }
    nodes.push(<span class="pos-sc">POS</span>)
    lastIndex = match.index + match[0].length
  }

  if (lastIndex === 0) return text
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}
