import type {
  Disposable,
  SoloEmulatorStatus,
  SoloPaymentInfo,
  SoloPaymentStatus,
} from '../types'

const SOLO_IDLE_IMG = '/solo/solologo.png'
const SOLO_PAYMENT_IMG = '/solo/solo.png'

const PROCESSING_STEP_MS = 240
const COMPLETED_DISPLAY_MS = 2200
const CANCELLED_DISPLAY_MS = 1400

export interface StartSoloPaymentRequest {
  amount?: number | string
  cents?: number
  amountCents?: number
  currency?: string
  paymentId?: string
  reference?: string
  description?: string
  requestedBy?: string
  force?: boolean
}

export interface StartSoloPaymentOutcome {
  ok: boolean
  payment?: SoloPaymentInfo
  reason?: 'invalid_amount' | 'busy'
}

export interface CancelSoloPaymentOutcome {
  ok: boolean
  payment?: SoloPaymentInfo
  reason?: 'no_active_payment' | 'payment_id_mismatch'
}

export interface SumUpSoloEmulatorCallbacks {
  onStatusChange?: (status: SoloPaymentStatus, payment: SoloPaymentInfo | null) => void
  onPaymentStarted?: (payment: SoloPaymentInfo) => void
  onPaymentProcessing?: (payment: SoloPaymentInfo) => void
  onPaymentResult?: (payment: SoloPaymentInfo) => void
  isAudioMuted?: () => boolean
}

export interface SumUpSoloEmulator extends Disposable {
  rootEl: HTMLDivElement
  startPayment: (req: StartSoloPaymentRequest) => StartSoloPaymentOutcome
  cancelPayment: (paymentId?: string, reason?: string) => CancelSoloPaymentOutcome
  handlePowerChange: (poweredOn: boolean) => void
  reset: () => void
  getState: () => { status: SoloPaymentStatus; activePayment: SoloPaymentInfo | null }
  getStatusSnapshot: (
    tabletId: string,
    poweredOn: boolean,
    enabled: boolean,
  ) => SoloEmulatorStatus
}

function parseAmountCents(req: StartSoloPaymentRequest): number | null {
  if (typeof req.cents === 'number' && Number.isFinite(req.cents)) {
    const c = Math.round(req.cents)
    return c > 0 ? c : null
  }
  if (typeof req.amountCents === 'number' && Number.isFinite(req.amountCents)) {
    const c = Math.round(req.amountCents)
    return c > 0 ? c : null
  }
  if (typeof req.amount === 'number' && Number.isFinite(req.amount)) {
    const c = Math.round(req.amount * 100)
    return c > 0 ? c : null
  }
  if (typeof req.amount === 'string') {
    const cleaned = req.amount
      .trim()
      .replace(/[^\d.,-]/g, '')
      .replace(',', '.')
    const parsed = Number(cleaned)
    if (Number.isFinite(parsed)) {
      const c = Math.round(parsed * 100)
      return c > 0 ? c : null
    }
  }
  return null
}

function formatSoloAmount(cents: number, currency: string): string {
  const amount = cents / 100
  const formatted = new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)

  const upper = currency.trim().toUpperCase()
  if (!upper || upper === 'EUR') {
    return `${formatted} €`
  }
  if (upper === 'USD') {
    return `$${formatted}`
  }
  if (upper === 'GBP') {
    return `£${formatted}`
  }
  return `${formatted} ${upper}`
}

function generateTransactionCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = 'SU'
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

function playSoloTone(
  kind: 'tap' | 'success' | 'cancel',
  isAudioMuted?: () => boolean,
) {
  if (isAudioMuted?.() || typeof window === 'undefined') return
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AudioCtx) return

  try {
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const tone = (
      freq: number,
      startOffset: number,
      duration: number,
      gainPeak: number,
      type: OscillatorType = 'sine',
    ) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, now + startOffset)
      gain.gain.setValueAtTime(0.0001, now + startOffset)
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration,
      )
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + startOffset)
      osc.stop(now + startOffset + duration + 0.02)
    }

    if (kind === 'tap') {
      tone(1480, 0, 0.09, 0.07)
    } else if (kind === 'success') {
      tone(1046.5, 0, 0.11, 0.08)
      tone(1568, 0.11, 0.18, 0.09)
    } else {
      tone(440, 0, 0.14, 0.07, 'triangle')
      tone(310, 0.12, 0.18, 0.06, 'triangle')
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {})
    }, 600)
  } catch {
    // Ignore audio context restrictions
  }
}

export function createSumUpSoloEmulator(
  callbacks: SumUpSoloEmulatorCallbacks = {},
): SumUpSoloEmulator {
  let disposed = false
  let paymentSeq = 0
  let status: SoloPaymentStatus = 'idle'
  let activePayment: SoloPaymentInfo | null = null
  let processingDotCount = 1
  const timers = new Set<number>()

  const clearAllTimers = () => {
    for (const id of timers) {
      window.clearTimeout(id)
    }
    timers.clear()
  }

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      if (!disposed) fn()
    }, ms)
    timers.add(id)
    return id
  }

  // Root DOM container rendered inside the SumUp Solo 3D screen wrapper
  const rootEl = document.createElement('div')
  rootEl.className = 'solo-emulator'
  rootEl.dataset.state = 'idle'

  // Idle view (solologo.png)
  const idleLayer = document.createElement('div')
  idleLayer.className = 'solo-layer solo-layer-idle'
  const idleImg = document.createElement('img')
  idleImg.className = 'solo-bg-img'
  idleImg.src = SOLO_IDLE_IMG
  idleImg.alt = 'SumUp Solo Idle'
  idleImg.draggable = false
  idleLayer.appendChild(idleImg)

  // Payment view (Solo.png + dynamic amount overlay + clickable trash & NFC tap zones + dots)
  const payLayer = document.createElement('div')
  payLayer.className = 'solo-layer solo-layer-pay'

  const payImg = document.createElement('img')
  payImg.className = 'solo-bg-img'
  payImg.src = SOLO_PAYMENT_IMG
  payImg.alt = 'SumUp Solo Payment'
  payImg.draggable = false
  payLayer.appendChild(payImg)

  // Dynamic amount mask & text strictly overwriting "11,50" in Solo.png
  const amountMask = document.createElement('div')
  amountMask.className = 'solo-amount-mask'
  const amountText = document.createElement('span')
  amountText.className = 'solo-amount-text'
  amountText.textContent = '0,00 €'
  amountMask.appendChild(amountText)
  payLayer.appendChild(amountMask)

  // Clickable trash-can button aligned over the trash icon in Solo.png
  const cancelBtn = document.createElement('button')
  cancelBtn.type = 'button'
  cancelBtn.className = 'solo-cancel-hotspot'
  cancelBtn.title = 'Zahlung abbrechen'
  cancelBtn.setAttribute('aria-label', 'Zahlung abbrechen')
  payLayer.appendChild(cancelBtn)

  // Clickable contactless NFC tap area aligned over the card/hand graphic in Solo.png
  const tapBtn = document.createElement('button')
  tapBtn.type = 'button'
  tapBtn.className = 'solo-tap-hotspot'
  tapBtn.title = 'Karte antippen zum Bezahlen'
  tapBtn.setAttribute('aria-label', 'Karte antippen zum Bezahlen')
  const tapHint = document.createElement('span')
  tapHint.className = 'solo-tap-hint'
  tapHint.textContent = 'Karte antippen'
  tapBtn.appendChild(tapHint)
  payLayer.appendChild(tapBtn)

  // Dynamic 4 progress dots aligned over the Solo.png dots for processing animation
  const dotsBar = document.createElement('div')
  dotsBar.className = 'solo-dots-overlay'
  const dotEls: HTMLSpanElement[] = []
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement('span')
    dot.className = 'solo-dot'
    dotsBar.appendChild(dot)
    dotEls.push(dot)
  }
  payLayer.appendChild(dotsBar)

  // Result overlay (approved / cancelled) keeping Solo status bar visible at top
  const resultLayer = document.createElement('div')
  resultLayer.className = 'solo-layer solo-layer-result'
  const resultIcon = document.createElement('div')
  resultIcon.className = 'solo-result-icon'
  const resultTitle = document.createElement('div')
  resultTitle.className = 'solo-result-title'
  const resultAmount = document.createElement('div')
  resultAmount.className = 'solo-result-amount'
  const resultSub = document.createElement('div')
  resultSub.className = 'solo-result-sub'
  resultLayer.append(resultIcon, resultTitle, resultAmount, resultSub)

  rootEl.append(idleLayer, payLayer, resultLayer)

  const render = () => {
    rootEl.dataset.state = status

    if (activePayment) {
      const formatted = formatSoloAmount(
        activePayment.cents,
        activePayment.currency,
      )
      amountText.textContent = formatted
      amountText.classList.toggle('is-compact', formatted.length >= 10)
      resultAmount.textContent = formatted
    }

    for (let i = 0; i < dotEls.length; i++) {
      dotEls[i].classList.toggle('is-filled', i < processingDotCount)
    }

    cancelBtn.disabled = status !== 'pending' && status !== 'processing'
    tapBtn.disabled = status !== 'pending'

    if (status === 'pending') {
      tapHint.textContent = 'Karte antippen'
    } else if (status === 'processing') {
      tapHint.textContent = 'Wird verarbeitet…'
    } else if (status === 'completed') {
      resultIcon.innerHTML =
        '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
      resultTitle.textContent = 'Zahlung erfolgreich'
      resultSub.textContent = activePayment?.transactionCode
        ? `Beleg-Nr. ${activePayment.transactionCode}`
        : 'Genehmigt'
    } else if (status === 'cancelled') {
      resultIcon.innerHTML =
        '<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      resultTitle.textContent = 'Zahlung abgebrochen'
      resultSub.textContent =
        activePayment?.reason === 'remote_cancelled'
          ? 'Von Kasse storniert'
          : 'Am Terminal abgebrochen'
    }
  }

  const returnToIdle = () => {
    clearAllTimers()
    status = 'idle'
    activePayment = null
    processingDotCount = 1
    render()
    callbacks.onStatusChange?.('idle', null)
  }

  const finalizePayment = (
    nextStatus: 'completed' | 'cancelled',
    reason?: string,
  ) => {
    if (!activePayment) return
    clearAllTimers()

    const finished: SoloPaymentInfo = {
      ...activePayment,
      status: nextStatus,
      completedAt: Date.now(),
      ...(reason ? { reason } : {}),
      ...(nextStatus === 'completed'
        ? { transactionCode: generateTransactionCode() }
        : {}),
    }

    activePayment = finished
    status = nextStatus
    render()

    playSoloTone(
      nextStatus === 'completed' ? 'success' : 'cancel',
      callbacks.isAudioMuted,
    )

    callbacks.onPaymentResult?.(finished)
    callbacks.onStatusChange?.(nextStatus, finished)

    schedule(
      () => {
        returnToIdle()
      },
      nextStatus === 'completed' ? COMPLETED_DISPLAY_MS : CANCELLED_DISPLAY_MS,
    )
  }

  const beginContactlessProcessing = () => {
    if (status !== 'pending' || !activePayment) return
    clearAllTimers()
    status = 'processing'
    processingDotCount = 1
    activePayment = {
      ...activePayment,
      status: 'processing',
    }
    render()
    playSoloTone('tap', callbacks.isAudioMuted)
    callbacks.onPaymentProcessing?.(activePayment)
    callbacks.onStatusChange?.('processing', activePayment)

    schedule(() => {
      processingDotCount = 2
      render()
    }, PROCESSING_STEP_MS)

    schedule(() => {
      processingDotCount = 3
      render()
    }, PROCESSING_STEP_MS * 2)

    schedule(() => {
      processingDotCount = 4
      render()
    }, PROCESSING_STEP_MS * 3)

    schedule(() => {
      finalizePayment('completed')
    }, PROCESSING_STEP_MS * 4 + 140)
  }

  const onTapClick = (e: MouseEvent) => {
    e.stopPropagation()
    beginContactlessProcessing()
  }

  const onCancelClick = (e: MouseEvent) => {
    e.stopPropagation()
    if (status === 'pending' || status === 'processing') {
      finalizePayment('cancelled', 'user_cancelled')
    }
  }

  tapBtn.addEventListener('click', onTapClick)
  cancelBtn.addEventListener('click', onCancelClick)

  const startPayment = (
    req: StartSoloPaymentRequest,
  ): StartSoloPaymentOutcome => {
    const cents = parseAmountCents(req)
    if (cents === null) {
      return { ok: false, reason: 'invalid_amount' }
    }

    if (status === 'pending' || status === 'processing') {
      if (req.force && activePayment) {
        finalizePayment('cancelled', 'superseded')
      } else {
        return { ok: false, reason: 'busy', payment: activePayment ?? undefined }
      }
    }

    clearAllTimers()
    paymentSeq++

    const currency =
      typeof req.currency === 'string' && req.currency.trim()
        ? req.currency.trim().toUpperCase()
        : 'EUR'
    const paymentId =
      typeof req.paymentId === 'string' && req.paymentId.trim()
        ? req.paymentId.trim()
        : `solo-${Date.now()}-${paymentSeq}`

    const payment: SoloPaymentInfo = {
      paymentId,
      amount: Math.round(cents) / 100,
      cents,
      currency,
      reference:
        typeof req.reference === 'string' && req.reference.trim()
          ? req.reference.trim()
          : undefined,
      description:
        typeof req.description === 'string' && req.description.trim()
          ? req.description.trim()
          : undefined,
      status: 'pending',
      requestedBy: req.requestedBy || 'host',
      startedAt: Date.now(),
    }

    activePayment = payment
    status = 'pending'
    processingDotCount = 1
    render()

    callbacks.onPaymentStarted?.(payment)
    callbacks.onStatusChange?.('pending', payment)

    return { ok: true, payment }
  }

  const cancelPayment = (
    paymentId?: string,
    reason = 'remote_cancelled',
  ): CancelSoloPaymentOutcome => {
    if (
      (status !== 'pending' && status !== 'processing') ||
      !activePayment
    ) {
      return { ok: false, reason: 'no_active_payment' }
    }
    if (paymentId && activePayment.paymentId !== paymentId) {
      return {
        ok: false,
        reason: 'payment_id_mismatch',
        payment: activePayment,
      }
    }

    const cancelledRef = activePayment
    finalizePayment('cancelled', reason)
    return {
      ok: true,
      payment: activePayment ?? cancelledRef,
    }
  }

  const handlePowerChange = (poweredOn: boolean) => {
    if (poweredOn) return
    if (status === 'pending' || status === 'processing') {
      if (activePayment) {
        clearAllTimers()
        const cancelled: SoloPaymentInfo = {
          ...activePayment,
          status: 'cancelled',
          completedAt: Date.now(),
          reason: 'powered_off',
        }
        status = 'idle'
        activePayment = null
        processingDotCount = 1
        render()
        callbacks.onPaymentResult?.(cancelled)
        callbacks.onStatusChange?.('idle', null)
      }
    } else if (status !== 'idle') {
      returnToIdle()
    }
  }

  const reset = () => {
    returnToIdle()
  }

  const getState = () => ({
    status,
    activePayment,
  })

  const getStatusSnapshot = (
    tabletId: string,
    poweredOn: boolean,
    enabled: boolean,
  ): SoloEmulatorStatus => ({
    available: true,
    tabletId,
    poweredOn,
    enabled,
    status,
    activePayment,
  })

  const dispose = () => {
    if (disposed) return
    disposed = true
    clearAllTimers()
    tapBtn.removeEventListener('click', onTapClick)
    cancelBtn.removeEventListener('click', onCancelClick)
  }

  render()

  return {
    rootEl,
    startPayment,
    cancelPayment,
    handlePowerChange,
    reset,
    getState,
    getStatusSnapshot,
    dispose,
  }
}
