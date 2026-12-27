import type { TabletInstance, ThreeModule } from './types'

export interface Rect2D {
  left: number
  top: number
  right: number
  bottom: number
}

export interface Size2D {
  width: number
  height: number
}

export interface ScreenObstacle extends Rect2D {
  id: string
  poweredOn: boolean
  /** Inner active display area (excluding hardware bezel) */
  inner: Rect2D
}

export interface VirtualScreensSnapshot {
  stageWidth: number
  stageHeight: number
  screens: ScreenObstacle[]
  destScreens: ScreenObstacle[] | null
  officeLoginRect: Rect2D | null
  isFullscreenScreen: boolean
  isTweening: boolean
}

export interface HudObstacleInfo {
  obstacles: Rect2D[]
  topGroupRect: Rect2D | null
  topNavRect: Rect2D | null
  leftControlsTop: number | null
  rightControlsTop: number | null
  bottomCenterTop: number | null
}

export type ChallengeLayoutMode =
  | 'card'
  | 'grid'
  | 'bar'
  | 'pill-next'
  | 'pill'
  | 'mini-pill'

export type ChallengeDock =
  | 'top-left'
  | 'top-right'
  | 'top-center'
  | 'bottom-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'mid-left'
  | 'mid-right'
  | 'hud-top-gap'
  | 'pocket'

export type ChallengeToastSide = 'below' | 'above' | 'right' | 'left'

export interface ChallengePlacement {
  mode: ChallengeLayoutMode
  x: number
  y: number
  width: number
  height: number
  dock: ChallengeDock
  alignX: 'left' | 'center' | 'right'
  toastSide: ChallengeToastSide
  autoCompacted: boolean
  screenOverlapArea: number
}

export interface SolveChallengePlacementInput {
  stageWidth: number
  stageHeight: number
  screens: ReadonlyArray<ScreenObstacle>
  destScreens?: ReadonlyArray<ScreenObstacle> | null
  hud: HudObstacleInfo
  userCollapsed: boolean
  hasResetButton: boolean
  nextStepLabelLength: number
  toastOnly?: boolean
  measuredSizes?: Partial<Record<ChallengeLayoutMode, Size2D>>
  toastSize?: Size2D
  prev?: ChallengePlacement | null
}

const DEFAULT_TOAST_SIZE: Size2D = { width: 236, height: 50 }

export function rectOverlapArea(a: Rect2D, b: Rect2D): number {
  const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  if (ox <= 0) return 0
  const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  if (oy <= 0) return 0
  return ox * oy
}

export function rectDistance(a: Rect2D, b: Rect2D): number {
  const dx = Math.max(0, b.left - a.right, a.left - b.right)
  const dy = Math.max(0, b.top - a.bottom, a.top - b.bottom)
  return Math.hypot(dx, dy)
}

function totalOverlapArea(rect: Rect2D, obstacles: ReadonlyArray<Rect2D>): number {
  let sum = 0
  for (let i = 0; i < obstacles.length; i++) {
    sum += rectOverlapArea(rect, obstacles[i])
  }
  return sum
}

function minDistanceToRects(rect: Rect2D, obstacles: ReadonlyArray<Rect2D>): number {
  if (obstacles.length === 0) return 999
  let minD = Infinity
  for (let i = 0; i < obstacles.length; i++) {
    const d = rectDistance(rect, obstacles[i])
    if (d < minD) minD = d
    if (minD === 0) return 0
  }
  return minD
}

function unionRects(rects: ReadonlyArray<Rect2D>): Rect2D | null {
  if (rects.length === 0) return null
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i]
    if (r.left < left) left = r.left
    if (r.top < top) top = r.top
    if (r.right > right) right = r.right
    if (r.bottom > bottom) bottom = r.bottom
  }
  if (right <= left || bottom <= top) return null
  return { left, top, right, bottom }
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

export function getEstimatedModeSize(
  mode: ChallengeLayoutMode,
  hasResetButton: boolean,
  nextStepLabelLength: number,
  measuredSizes?: Partial<Record<ChallengeLayoutMode, Size2D>>,
): Size2D {
  const measured = measuredSizes?.[mode]
  if (measured && measured.width > 12 && measured.height > 12) {
    return measured
  }
  const resetExtra = hasResetButton ? 25 : 0
  switch (mode) {
    case 'card':
      return { width: 224, height: 178 }
    case 'grid':
      return { width: 312, height: 94 }
    case 'bar':
      return { width: 564 + resetExtra, height: 32 }
    case 'pill-next': {
      const estW = Math.round(
        clamp(110 + Math.max(8, nextStepLabelLength) * 6.8, 174, 282),
      )
      return { width: estW, height: 30 }
    }
    case 'pill':
      return { width: 136, height: 30 }
    case 'mini-pill':
      return { width: 68, height: 28 }
  }
}

function modeRichnessGroup(
  mode: ChallengeLayoutMode,
  userCollapsed: boolean,
): number {
  if (userCollapsed) {
    return mode === 'pill' ? 0 : 1
  }
  switch (mode) {
    case 'card':
    case 'bar':
    case 'grid':
      return 0
    case 'pill-next':
      return 1
    case 'pill':
      return 2
    case 'mini-pill':
      return 3
  }
}

function modeBasePenalty(mode: ChallengeLayoutMode): number {
  switch (mode) {
    case 'card':
      return 0
    case 'bar':
      return 6
    case 'grid':
      return 11
    case 'pill-next':
      return 0
    case 'pill':
      return 0
    case 'mini-pill':
      return 0
  }
}

function dockBasePenalty(dock: ChallengeDock): number {
  switch (dock) {
    case 'top-left':
      return 0
    case 'top-right':
      return 6
    case 'bottom-center':
      return 9
    case 'top-center':
      return 11
    case 'mid-left':
      return 15
    case 'mid-right':
      return 15
    case 'bottom-left':
      return 17
    case 'bottom-right':
      return 17
    case 'hud-top-gap':
      return 4
    case 'pocket':
      return 32
  }
}

function computeAlignX(
  x: number,
  w: number,
  stageWidth: number,
  dock: ChallengeDock,
): 'left' | 'center' | 'right' {
  if (
    dock === 'top-center' ||
    dock === 'bottom-center' ||
    dock === 'hud-top-gap'
  ) {
    return 'center'
  }
  if (dock === 'top-right' || dock === 'mid-right' || dock === 'bottom-right') {
    return 'right'
  }
  if (dock === 'top-left' || dock === 'mid-left' || dock === 'bottom-left') {
    return 'left'
  }
  const cx = x + w * 0.5
  if (cx < stageWidth * 0.35) return 'left'
  if (cx > stageWidth * 0.65) return 'right'
  return 'center'
}

export function resolveToastSide(
  widgetRect: Rect2D,
  alignX: 'left' | 'center' | 'right',
  toastSize: Size2D,
  screens: ReadonlyArray<ScreenObstacle>,
  hudObstacles: ReadonlyArray<Rect2D>,
  stageWidth: number,
  stageHeight: number,
): ChallengeToastSide {
  const tw = toastSize.width
  const th = toastSize.height
  const gap = 8
  const pad = 4

  const alignedLeft =
    alignX === 'right'
      ? widgetRect.right - tw
      : alignX === 'center'
        ? (widgetRect.left + widgetRect.right - tw) * 0.5
        : widgetRect.left
  const inBottomHalf = (widgetRect.top + widgetRect.bottom) * 0.5 > stageHeight * 0.55
  const clampedAlignedLeft = clamp(alignedLeft, pad, Math.max(pad, stageWidth - tw - pad))
  const centeredTop = clamp(
    (widgetRect.top + widgetRect.bottom - th) * 0.5,
    pad,
    Math.max(pad, stageHeight - th - pad),
  )
  const sideTop = inBottomHalf
    ? clamp(widgetRect.bottom - th, pad, Math.max(pad, stageHeight - th - pad))
    : centeredTop
  const orderedSides: ChallengeToastSide[] = inBottomHalf
    ? ['above', 'right', 'left', 'below']
    : ['below', 'right', 'left', 'above']

  const sideRect = (side: ChallengeToastSide): Rect2D => {
    switch (side) {
      case 'below':
        return {
          left: clampedAlignedLeft,
          top: widgetRect.bottom + gap,
          right: clampedAlignedLeft + tw,
          bottom: widgetRect.bottom + gap + th,
        }
      case 'above':
        return {
          left: clampedAlignedLeft,
          top: widgetRect.top - gap - th,
          right: clampedAlignedLeft + tw,
          bottom: widgetRect.top - gap,
        }
      case 'right':
        return {
          left: widgetRect.right + gap,
          top: sideTop,
          right: widgetRect.right + gap + tw,
          bottom: sideTop + th,
        }
      case 'left':
        return {
          left: widgetRect.left - gap - tw,
          top: sideTop,
          right: widgetRect.left - gap,
          bottom: sideTop + th,
        }
    }
  }

  let bestSide: ChallengeToastSide = orderedSides[0]
  let bestKey: [number, number, number, number] = [
    Infinity,
    Infinity,
    Infinity,
    Infinity,
  ]

  for (let i = 0; i < orderedSides.length; i++) {
    const side = orderedSides[i]
    const r = sideRect(side)
    const outOfBounds =
      r.left < pad ||
      r.top < pad ||
      r.right > stageWidth - pad ||
      r.bottom > stageHeight - pad
        ? 1
        : 0
    const screenOverlap = totalOverlapArea(r, screens)
    const hudOverlap = totalOverlapArea(r, hudObstacles)
    const key: [number, number, number, number] = [
      outOfBounds,
      screenOverlap > 0 ? 1 : 0,
      hudOverlap > 0 ? 1 : 0,
      i,
    ]
    if (
      key[0] < bestKey[0] ||
      (key[0] === bestKey[0] &&
        (key[1] < bestKey[1] ||
          (key[1] === bestKey[1] &&
            (key[2] < bestKey[2] ||
              (key[2] === bestKey[2] && key[3] < bestKey[3])))))
    ) {
      bestKey = key
      bestSide = side
    }
  }

  return bestSide
}

interface Candidate {
  mode: ChallengeLayoutMode
  x: number
  y: number
  w: number
  h: number
  dock: ChallengeDock
}

interface EvaluatedCandidate {
  cand: Candidate
  screenOverlap: number
  innerWeightedOverlap: number
  hudOverlap: number
  destScreenOverlap: number
  richnessGroup: number
  softScore: number
}

function compareEvaluated(a: EvaluatedCandidate, b: EvaluatedCandidate): number {
  const aScreenHit = a.screenOverlap > 0.5 ? 1 : 0
  const bScreenHit = b.screenOverlap > 0.5 ? 1 : 0
  if (aScreenHit !== bScreenHit) return aScreenHit - bScreenHit

  const aHudHit = a.hudOverlap > 0.5 ? 1 : 0
  const bHudHit = b.hudOverlap > 0.5 ? 1 : 0
  if (aHudHit !== bHudHit) return aHudHit - bHudHit

  // When every candidate overlaps a virtual screen (e.g. 100% zoomed-in on a screen),
  // minimize active screen blockage above all else (automatically shrinks to mini-pill
  // and tucks into the top HUD gap or outer edge).
  if (aScreenHit === 1) {
    const innerDiff = a.innerWeightedOverlap - b.innerWeightedOverlap
    if (Math.abs(innerDiff) > 1) return innerDiff
    const totalDiff = a.screenOverlap - b.screenOverlap
    if (Math.abs(totalDiff) > 1) return totalDiff
    if (a.hudOverlap !== b.hudOverlap) return a.hudOverlap - b.hudOverlap
    const aInHudGap = a.cand.dock === 'hud-top-gap' ? 0 : 1
    const bInHudGap = b.cand.dock === 'hud-top-gap' ? 0 : 1
    if (aInHudGap !== bInHudGap) return aInHudGap - bInHudGap
    return a.softScore - b.softScore
  }

  if (a.richnessGroup !== b.richnessGroup) {
    return a.richnessGroup - b.richnessGroup
  }

  const aDestHit = a.destScreenOverlap > 0.5 ? 1 : 0
  const bDestHit = b.destScreenOverlap > 0.5 ? 1 : 0
  if (aDestHit !== bDestHit) return aDestHit - bDestHit

  return a.softScore - b.softScore
}

export function solveChallengePlacement(
  input: SolveChallengePlacementInput,
): ChallengePlacement {
  const stageW = Math.max(1, input.stageWidth)
  const stageH = Math.max(1, input.stageHeight)
  const {
    screens,
    destScreens,
    hud,
    userCollapsed,
    hasResetButton,
    nextStepLabelLength,
    toastOnly = false,
    measuredSizes,
    toastSize = DEFAULT_TOAST_SIZE,
    prev,
  } = input

  const edgePad = stageW <= 720 || stageH <= 500 ? 10 : 16
  const outerPad = 4

  const leftHudBottom = hud.topGroupRect
    ? Math.round(hud.topGroupRect.bottom + 8)
    : edgePad
  const rightHudBottom = hud.topNavRect
    ? Math.round(hud.topNavRect.bottom + 8)
    : edgePad
  const topHudBottom = Math.max(leftHudBottom, rightHudBottom)

  // Check for an open center gap inside the single-row top HUD bar
  let hudGap: { left: number; right: number; midY: number } | null = null
  if (hud.topGroupRect && hud.topNavRect) {
    const g = hud.topGroupRect
    const n = hud.topNavRect
    const vertOverlap = Math.min(g.bottom, n.bottom) - Math.max(g.top, n.top)
    if (vertOverlap > 10 && n.left - g.right >= 44) {
      hudGap = {
        left: g.right + 12,
        right: n.left - 12,
        midY: (Math.min(g.top, n.top) + Math.max(g.bottom, n.bottom)) * 0.5,
      }
    }
  }

  const screenUnion = unionRects(screens)
  const destUnion = destScreens && destScreens.length > 0 ? unionRects(destScreens) : null
  const allHudRects = hud.obstacles

  const modes: ChallengeLayoutMode[] = toastOnly
    ? ['pill']
    : userCollapsed
      ? ['pill', 'mini-pill']
      : ['card', 'bar', 'grid', 'pill-next', 'pill', 'mini-pill']

  let best: EvaluatedCandidate | null = null

  const evaluate = (cand: Candidate): EvaluatedCandidate => {
    const rect: Rect2D = {
      left: cand.x,
      top: cand.y,
      right: cand.x + cand.w,
      bottom: cand.y + cand.h,
    }
    let screenOverlap = 0
    let innerWeightedOverlap = 0
    for (let i = 0; i < screens.length; i++) {
      const s = screens[i]
      const ov = rectOverlapArea(rect, s)
      if (ov > 0) {
        screenOverlap += ov
        const innerOv = rectOverlapArea(rect, s.inner)
        const weight = s.poweredOn ? 3.0 : 1.0
        innerWeightedOverlap += innerOv * weight + (ov - innerOv) * 0.35 * weight
      }
    }

    const hudOverlap = totalOverlapArea(rect, allHudRects)
    const destScreenOverlap =
      destScreens && destScreens.length > 0
        ? totalOverlapArea(rect, destScreens)
        : 0

    const richnessGroup = toastOnly
      ? 0
      : modeRichnessGroup(cand.mode, userCollapsed)

    let softScore =
      (toastOnly ? 0 : modeBasePenalty(cand.mode)) + dockBasePenalty(cand.dock)

    // Prefer horizontal shapes (bar/grid) over tall vertical cards in centered horizontal docks
    if (
      !toastOnly &&
      cand.mode === 'card' &&
      (cand.dock === 'bottom-center' || cand.dock === 'top-center')
    ) {
      softScore += 10
    }

    const minScreenGap = minDistanceToRects(rect, screens)
    if (minScreenGap < 10) {
      softScore += (10 - minScreenGap) * 2.2
    }

    const minHudGap = minDistanceToRects(rect, allHudRects)
    if (minHudGap < 6) {
      softScore += (6 - minHudGap) * 1.4
    }

    // Prefer keeping a comfortable outer viewport margin over kissing the window border
    const minViewportEdge = Math.min(
      rect.left,
      rect.top,
      stageW - rect.right,
      stageH - rect.bottom,
    )
    if (minViewportEdge < edgePad - 4) {
      softScore += (edgePad - 4 - minViewportEdge) * 0.8
    }

    // Small preference for keeping tight fullscreen bars centered vertically in their band
    if (
      prev &&
      screenOverlap === 0 &&
      hudOverlap === 0 &&
      destScreenOverlap === 0 &&
      prev.mode === cand.mode &&
      prev.dock === cand.dock &&
      Math.abs(prev.x - cand.x) <= 20 &&
      Math.abs(prev.y - cand.y) <= 20
    ) {
      softScore -= cand.dock === 'pocket' ? 4 : 8
    }

    return {
      cand,
      screenOverlap,
      innerWeightedOverlap,
      hudOverlap,
      destScreenOverlap,
      richnessGroup,
      softScore,
    }
  }

  for (let mIdx = 0; mIdx < modes.length; mIdx++) {
    const mode = modes[mIdx]
    const size = toastOnly
      ? toastSize
      : getEstimatedModeSize(
          mode,
          hasResetButton,
          nextStepLabelLength,
          measuredSizes,
        )
    const w = Math.round(size.width)
    const h = Math.round(size.height)

    // Skip modes wider/taller than the viewport itself (unless it's the final fallback)
    if (
      mIdx < modes.length - 1 &&
      (w > stageW - outerPad * 2 || h > stageH - outerPad * 2)
    ) {
      continue
    }

    const minX = 2
    const maxX = Math.max(2, stageW - w - 2)
    const minY = 2
    const maxY = Math.max(2, stageH - h - 2)

    const seenKeys = new Set<string>()
    const candidates: Candidate[] = []

    const addCand = (rawX: number, rawY: number, dock: ChallengeDock) => {
      const x = Math.round(clamp(rawX, minX, maxX))
      const y = Math.round(clamp(rawY, minY, maxY))
      const key = `${dock}:${Math.round(x / 3)}:${Math.round(y / 3)}`
      if (seenKeys.has(key)) return
      seenKeys.add(key)
      candidates.push({ mode, x, y, w, h, dock })
    }

    const centerX = (stageW - w) * 0.5
    const rightX = stageW - edgePad - w
    const bottomY = stageH - edgePad - h
    const leftBoundBottom = hud.leftControlsTop ?? stageH - edgePad
    const rightBoundBottom = hud.rightControlsTop ?? stageH - edgePad

    // 1. Canonical viewport docks
    addCand(edgePad, leftHudBottom, 'top-left')
    addCand(rightX, rightHudBottom, 'top-right')
    addCand(centerX, topHudBottom, 'top-center')
    addCand(centerX, bottomY, 'bottom-center')
    addCand(edgePad, bottomY, 'bottom-left')
    addCand(rightX, bottomY, 'bottom-right')
    addCand(
      edgePad,
      (leftHudBottom + Math.max(leftHudBottom, leftBoundBottom - h)) * 0.5,
      'mid-left',
    )
    addCand(
      rightX,
      (rightHudBottom + Math.max(rightHudBottom, rightBoundBottom - h)) * 0.5,
      'mid-right',
    )

    if (hud.leftControlsTop !== null) {
      addCand(edgePad, hud.leftControlsTop - 10 - h, 'bottom-left')
    }
    if (hud.rightControlsTop !== null) {
      addCand(rightX, hud.rightControlsTop - 10 - h, 'bottom-right')
    }
    if (hud.bottomCenterTop !== null) {
      addCand(centerX, hud.bottomCenterTop - 10 - h, 'bottom-center')
    }

    // 2. Inline top HUD bar gap (single-row bar/pills sit cleanly between left controls and right nav)
    if (hudGap && h <= 44 && hudGap.right - hudGap.left >= w) {
      const gapCenterX = (hudGap.left + hudGap.right - w) * 0.5
      addCand(gapCenterX, hudGap.midY - h * 0.5, 'hud-top-gap')
      if (screenUnion && screenUnion.top >= h + 4) {
        addCand(
          gapCenterX,
          Math.min(hudGap.midY - h * 0.5, screenUnion.top - h - 2),
          'hud-top-gap',
        )
      }
    }

    // 3. Margin-centered bands around visible virtual screens (current & tween destination)
    const unions: Rect2D[] = []
    if (screenUnion) unions.push(screenUnion)
    if (destUnion) unions.push(destUnion)

    for (let uIdx = 0; uIdx < unions.length; uIdx++) {
      const u = unions[uIdx]

      // Band below screens
      const belowSpace = stageH - u.bottom
      if (belowSpace >= h + 2) {
        const yBelow =
          belowSpace >= h + edgePad + 8
            ? bottomY
            : u.bottom + (belowSpace - h) * 0.5
        addCand(centerX, yBelow, 'bottom-center')
        addCand(edgePad, yBelow, 'bottom-left')
        addCand(rightX, yBelow, 'bottom-right')
      }

      // Band above screens
      const aboveSpace = u.top - topHudBottom
      if (aboveSpace >= h + 2) {
        const yAbove =
          aboveSpace >= h + 14
            ? topHudBottom
            : topHudBottom + (aboveSpace - h) * 0.5
        addCand(edgePad, yAbove, 'top-left')
        addCand(centerX, yAbove, 'top-center')
        addCand(rightX, yAbove, 'top-right')
      }

      // Band left of screens
      const leftSpace = u.left
      if (leftSpace >= w + 2) {
        const xLeft =
          leftSpace >= w + edgePad + 8 ? edgePad : (leftSpace - w) * 0.5
        addCand(xLeft, leftHudBottom, 'top-left')
        addCand(
          xLeft,
          (leftHudBottom + Math.max(leftHudBottom, leftBoundBottom - h)) * 0.5,
          'mid-left',
        )
        addCand(xLeft, bottomY, 'bottom-left')
        if (hud.leftControlsTop !== null) {
          addCand(xLeft, hud.leftControlsTop - 10 - h, 'bottom-left')
        }
      }

      // Band right of screens
      const rightSpace = stageW - u.right
      if (rightSpace >= w + 2) {
        const xRight =
          rightSpace >= w + edgePad + 8
            ? rightX
            : u.right + (rightSpace - w) * 0.5
        addCand(xRight, rightHudBottom, 'top-right')
        addCand(
          xRight,
          (rightHudBottom + Math.max(rightHudBottom, rightBoundBottom - h)) * 0.5,
          'mid-right',
        )
        addCand(xRight, bottomY, 'bottom-right')
        if (hud.rightControlsTop !== null) {
          addCand(xRight, hud.rightControlsTop - 10 - h, 'bottom-right')
        }
      }
    }

    // 4. Obstacle-snapped pockets (finds open gaps between multiple screens / HUD)
    const xLines = new Set<number>([
      Math.round(edgePad),
      Math.round(centerX),
      Math.round(rightX),
    ])
    const yLines = new Set<number>([
      Math.round(leftHudBottom),
      Math.round(rightHudBottom),
      Math.round(topHudBottom),
      Math.round(bottomY),
    ])

    for (let i = 0; i < screens.length; i++) {
      const s = screens[i]
      xLines.add(Math.round(s.left - 8 - w))
      xLines.add(Math.round(s.right + 8))
      xLines.add(Math.round(s.left - 4 - w))
      xLines.add(Math.round(s.right + 4))
      yLines.add(Math.round(s.top - 8 - h))
      yLines.add(Math.round(s.bottom + 8))
      yLines.add(Math.round(s.top - 4 - h))
      yLines.add(Math.round(s.bottom + 4))
    }

    for (let i = 0; i < allHudRects.length; i++) {
      const o = allHudRects[i]
      xLines.add(Math.round(o.left - 8 - w))
      xLines.add(Math.round(o.right + 8))
      yLines.add(Math.round(o.top - 8 - h))
      yLines.add(Math.round(o.bottom + 8))
    }

    for (const px of xLines) {
      if (px < minX || px > maxX) continue
      for (const py of yLines) {
        if (py < minY || py > maxY) continue
        addCand(px, py, 'pocket')
      }
    }

    // 5. Explicit evaluation of previous placement for smooth stickiness
    if (prev && prev.mode === mode) {
      addCand(prev.x, prev.y, prev.dock)
    }

    for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
      const ev = evaluate(candidates[cIdx])
      if (best === null || compareEvaluated(ev, best) < 0) {
        best = ev
      }
    }
  }

  // Defensive fallback (should always be populated above)
  if (!best) {
    return {
      mode: userCollapsed ? 'pill' : 'card',
      x: edgePad,
      y: leftHudBottom,
      width: 138,
      height: 30,
      dock: 'top-left',
      alignX: 'left',
      toastSide: 'below',
      autoCompacted: false,
      screenOverlapArea: 0,
    }
  }

  const chosen = best.cand
  const alignX = computeAlignX(chosen.x, chosen.w, stageW, chosen.dock)
  const widgetRect: Rect2D = {
    left: chosen.x,
    top: chosen.y,
    right: chosen.x + chosen.w,
    bottom: chosen.y + chosen.h,
  }
  const toastSide = resolveToastSide(
    widgetRect,
    alignX,
    toastSize,
    screens,
    allHudRects,
    stageW,
    stageH,
  )
  const autoCompacted =
    !toastOnly &&
    !userCollapsed &&
    (chosen.mode === 'pill-next' ||
      chosen.mode === 'pill' ||
      chosen.mode === 'mini-pill')

  return {
    mode: chosen.mode,
    x: chosen.x,
    y: chosen.y,
    width: chosen.w,
    height: chosen.h,
    dock: chosen.dock,
    alignX,
    toastSide,
    autoCompacted,
    screenOverlapArea: best.screenOverlap,
  }
}

/**
 * Reusable 3D-to-2D near-plane-clipped virtual screen projector (zero per-frame allocations).
 */
export function createTabletScreenProjector(THREE: ThreeModule) {
  const mvMatrix = new THREE.Matrix4()
  const worldPos = new THREE.Vector3()
  const worldQuat = new THREE.Quaternion()
  const normal = new THREE.Vector3()
  const toCam = new THREE.Vector3()
  const projPt = new THREE.Vector3()

  // Fixed scratch buffers for 4-corner quad + up to 5 clipped vertices
  const quadView = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ]
  const clipped = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ]

  const projectLocalQuad = (
    leftX: number,
    rightX: number,
    bottomY: number,
    topY: number,
    camera: InstanceType<ThreeModule['PerspectiveCamera']>,
    stageW: number,
    stageH: number,
  ): Rect2D | null => {
    quadView[0].set(leftX, bottomY, 0).applyMatrix4(mvMatrix)
    quadView[1].set(rightX, bottomY, 0).applyMatrix4(mvMatrix)
    quadView[2].set(rightX, topY, 0).applyMatrix4(mvMatrix)
    quadView[3].set(leftX, topY, 0).applyMatrix4(mvMatrix)

    // Sutherland-Hodgman clip against camera near plane (view space: forward is -Z)
    const nearZ = -(camera.near + 1)
    let outCount = 0
    for (let i = 0; i < 4; i++) {
      const a = quadView[i]
      const b = quadView[(i + 1) & 3]
      const aIn = a.z <= nearZ
      const bIn = b.z <= nearZ
      if (aIn && bIn) {
        clipped[outCount++].copy(b)
      } else if (aIn && !bIn) {
        const t = (nearZ - a.z) / (b.z - a.z)
        clipped[outCount++].lerpVectors(a, b, t)
      } else if (!aIn && bIn) {
        const t = (nearZ - a.z) / (b.z - a.z)
        clipped[outCount++].lerpVectors(a, b, t)
        clipped[outCount++].copy(b)
      }
    }

    if (outCount < 3) return null

    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    for (let i = 0; i < outCount; i++) {
      projPt.copy(clipped[i]).applyMatrix4(camera.projectionMatrix)
      const sx = (projPt.x * 0.5 + 0.5) * stageW
      const sy = (-projPt.y * 0.5 + 0.5) * stageH
      if (sx < minX) minX = sx
      if (sx > maxX) maxX = sx
      if (sy < minY) minY = sy
      if (sy > maxY) maxY = sy
    }

    if (maxX <= 0 || minX >= stageW || maxY <= 0 || minY >= stageH) {
      return null
    }

    const left = clamp(minX, 0, stageW)
    const top = clamp(minY, 0, stageH)
    const right = clamp(maxX, 0, stageW)
    const bottom = clamp(maxY, 0, stageH)
    if (right - left < 1 || bottom - top < 1) return null
    return { left, top, right, bottom }
  }

  return function projectTablets(
    tablets: ReadonlyArray<TabletInstance>,
    camera: InstanceType<ThreeModule['PerspectiveCamera']>,
    stageW: number,
    stageH: number,
  ): ScreenObstacle[] {
    if (stageW <= 0 || stageH <= 0) return []
    const out: ScreenObstacle[] = []
    for (let i = 0; i < tablets.length; i++) {
      const t = tablets[i]
      t.cutoutMesh.getWorldPosition(worldPos)
      t.cutoutMesh.getWorldQuaternion(worldQuat)
      normal.set(0, 0, 1).applyQuaternion(worldQuat)
      toCam.copy(camera.position).sub(worldPos)
      if (normal.dot(toCam) <= 0) continue

      mvMatrix.multiplyMatrices(camera.matrixWorldInverse, t.cutoutMesh.matrixWorld)

      const outerHalfW = t.tabletW * 0.5
      const outerHalfH = t.tabletH * 0.5
      const bottomBtnExtra =
        t.spec.kind === 'solo-emulator'
          ? 0
          : Math.max(0, 54 - t.spec.bezelPad)

      const outer = projectLocalQuad(
        -outerHalfW,
        outerHalfW,
        -outerHalfH - bottomBtnExtra,
        outerHalfH,
        camera,
        stageW,
        stageH,
      )
      if (!outer) continue

      const visibleCssW = t.spec.crop ? t.spec.crop.w : t.spec.cssW
      const visibleCssH = t.spec.crop ? t.spec.crop.h : t.spec.cssH
      const screenHalfW = visibleCssW * t.spec.physicalScale * 0.5
      const screenHalfH = visibleCssH * t.spec.physicalScale * 0.5

      const inner =
        projectLocalQuad(
          -screenHalfW,
          screenHalfW,
          -screenHalfH,
          screenHalfH,
          camera,
          stageW,
          stageH,
        ) ?? outer

      out.push({
        id: t.spec.id,
        poweredOn: t.poweredOn,
        left: outer.left,
        top: outer.top,
        right: outer.right,
        bottom: outer.bottom,
        inner,
      })
    }
    return out
  }
}
