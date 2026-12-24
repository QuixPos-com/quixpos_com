import { Component } from 'preact'

export interface HeroSlide {
  id: string
  label: string
  alt: string
  avif: string
  avifSm: string
  webp: string
  webpSm: string
  width: number
  height: number
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'full-pos',
    label: 'Kompletter Kassenplatz',
    alt: 'QuixPOS Kompletter Kassenplatz mit Tablet am VESA-Arm, Epson-Bondrucker, Kundendisplay und SumUp-Terminal',
    avif: '/infographics/full_pos_hero.avif',
    avifSm: '/infographics/full_pos_hero-720.avif',
    webp: '/infographics/full_pos_hero.webp',
    webpSm: '/infographics/full_pos_hero-720.webp',
    width: 1280,
    height: 940,
  },
  {
    id: 's9plus-vesa',
    label: 'Hauptkasse am VESA-Arm',
    alt: 'QuixPOS Hauptkasse auf großem Tablet an einer VESA-Halterung mit Bondrucker',
    avif: '/infographics/s9plus_vesa_hero.avif',
    avifSm: '/infographics/s9plus_vesa_hero-720.avif',
    webp: '/infographics/s9plus_vesa_hero.webp',
    webpSm: '/infographics/s9plus_vesa_hero-720.webp',
    width: 1280,
    height: 1024,
  },
  {
    id: 'a11-sumup',
    label: 'Kundendisplay & SumUp',
    alt: 'QuixPOS Kundendisplay mit integriertem SumUp-Kartenterminal und Trinkgeld-Auswahl',
    avif: '/infographics/a11_sumup_hero.avif',
    avifSm: '/infographics/a11_sumup_hero-720.avif',
    webp: '/infographics/a11_sumup_hero.webp',
    webpSm: '/infographics/a11_sumup_hero-720.webp',
    width: 1280,
    height: 860,
  },
  {
    id: 'backoffice',
    label: 'Backoffice & Etikettendruck',
    alt: 'QuixPOS Backoffice-Arbeitsplatz mit KI-Assistent, Artikelverwaltung und Zebra-Etikettendrucker',
    avif: '/infographics/backoffice_hero.avif',
    avifSm: '/infographics/backoffice_hero-720.avif',
    webp: '/infographics/backoffice_hero.webp',
    webpSm: '/infographics/backoffice_hero-720.webp',
    width: 1151,
    height: 1080,
  },
]

const XMAS_SLIDE_OVERRIDES: Partial<Record<string, HeroSlide>> = {
  'full-pos': {
    id: 'full-pos',
    label: 'Kompletter Kassenplatz',
    alt: 'QuixPOS Kompletter Kassenplatz mit Tablet am VESA-Arm, weihnachtlich verpacktem Bondrucker, Kundendisplay und SumUp-Terminal',
    avif: '/infographics/full_pos_hero_xmas.avif',
    avifSm: '/infographics/full_pos_hero_xmas-720.avif',
    webp: '/infographics/full_pos_hero_xmas.webp',
    webpSm: '/infographics/full_pos_hero_xmas-720.webp',
    width: 1280,
    height: 940,
  },
  's9plus-vesa': {
    id: 's9plus-vesa',
    label: 'Hauptkasse am VESA-Arm',
    alt: 'QuixPOS Hauptkasse auf großem Tablet an einer VESA-Halterung mit weihnachtlich verpacktem Bondrucker',
    avif: '/infographics/s9plus_vesa_hero_xmas.avif',
    avifSm: '/infographics/s9plus_vesa_hero_xmas-720.avif',
    webp: '/infographics/s9plus_vesa_hero_xmas.webp',
    webpSm: '/infographics/s9plus_vesa_hero_xmas-720.webp',
    width: 1280,
    height: 1023,
  },
}

export { isChristmasChestSeason } from '../seasonal'

export function getHeroSlides(christmas: boolean): readonly HeroSlide[] {
  if (!christmas) return HERO_SLIDES
  return HERO_SLIDES.map((slide) => XMAS_SLIDE_OVERRIDES[slide.id] ?? slide)
}

const AUTOPLAY_MS = 5500
const SWIPE_THRESHOLD_PX = 48

interface HeroCarouselProps {
  paused?: boolean
  christmas?: boolean
  onZoom?: (index: number) => void
}

interface HeroCarouselState {
  active: number
  cycleKey: number
  hovered: boolean
  focused: boolean
  tabHidden: boolean
  reducedMotion: boolean
  dragOffsetX: number
  isDragging: boolean
}

export class HeroCarousel extends Component<HeroCarouselProps, HeroCarouselState> {
  state: HeroCarouselState = {
    active: 0,
    cycleKey: 0,
    hovered: false,
    focused: false,
    tabHidden: false,
    reducedMotion: false,
    dragOffsetX: 0,
    isDragging: false,
  }

  private timerId: number | null = null
  private remainingMs = AUTOPLAY_MS
  private startedAt = 0
  private motionMedia: MediaQueryList | null = null

  private pointerId: number | null = null
  private pointerStartX = 0
  private pointerStartY = 0
  private pointerLockedAxis: 'x' | 'y' | null = null
  private suppressNextClick = false

  private isPaused(state = this.state, props = this.props): boolean {
    return (
      Boolean(props.paused) ||
      state.hovered ||
      state.focused ||
      state.tabHidden ||
      state.reducedMotion ||
      state.isDragging
    )
  }

  private clearTimer() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId)
      this.timerId = null
    }
  }

  private scheduleTimer() {
    if (typeof window === 'undefined') return
    this.clearTimer()
    if (this.isPaused()) return
    const delay = Math.max(50, this.remainingMs)
    this.startedAt = Date.now()
    this.timerId = window.setTimeout(() => {
      this.timerId = null
      this.remainingMs = AUTOPLAY_MS
      this.setState((prev) => ({
        active: (prev.active + 1) % HERO_SLIDES.length,
        cycleKey: prev.cycleKey + 1,
      }))
    }, delay)
  }

  private pauseTimer() {
    if (this.timerId !== null) {
      const elapsed = Date.now() - this.startedAt
      this.remainingMs = Math.max(0, this.remainingMs - elapsed)
      this.clearTimer()
    }
  }

  public goTo = (index: number) => {
    const count = HERO_SLIDES.length
    const next = ((index % count) + count) % count
    this.clearTimer()
    this.remainingMs = AUTOPLAY_MS
    this.setState((prev) => ({
      active: next,
      cycleKey: prev.cycleKey + 1,
    }))
  }

  private prev = () => this.goTo(this.state.active - 1)
  private next = () => this.goTo(this.state.active + 1)

  private onVisibilityChange = () => {
    this.setState({ tabHidden: document.visibilityState !== 'visible' })
  }

  private onMotionChange = (e: MediaQueryListEvent) => {
    this.setState({ reducedMotion: e.matches })
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.props.paused) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      this.prev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      this.next()
    }
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    this.pointerId = e.pointerId
    this.pointerStartX = e.clientX
    this.pointerStartY = e.clientY
    this.pointerLockedAxis = null
    this.suppressNextClick = false
  }

  private onPointerMove = (e: PointerEvent) => {
    if (this.pointerId !== e.pointerId) return
    const dx = e.clientX - this.pointerStartX
    const dy = e.clientY - this.pointerStartY

    if (this.pointerLockedAxis === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      if (Math.abs(dx) > Math.abs(dy)) {
        this.pointerLockedAxis = 'x'
        this.suppressNextClick = true
        const target = e.currentTarget as HTMLElement | null
        if (target && typeof target.setPointerCapture === 'function') {
          try {
            target.setPointerCapture(e.pointerId)
          } catch {
            // Ignore capture errors on synthetic events
          }
        }
      } else {
        this.pointerLockedAxis = 'y'
        return
      }
    }

    if (this.pointerLockedAxis === 'x') {
      const clamped = Math.max(-140, Math.min(140, dx))
      this.setState({ dragOffsetX: clamped, isDragging: true })
    }
  }

  private finishPointer = (e: PointerEvent, cancelled: boolean) => {
    if (this.pointerId !== e.pointerId) return
    const wasHorizontal = this.pointerLockedAxis === 'x'
    const dx = e.clientX - this.pointerStartX
    this.pointerId = null
    this.pointerLockedAxis = null

    if (wasHorizontal) {
      this.setState({ dragOffsetX: 0, isDragging: false })
      if (!cancelled && Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
        if (dx < 0) this.next()
        else this.prev()
      }
    }
  }

  private onPointerUp = (e: PointerEvent) => this.finishPointer(e, false)
  private onPointerCancel = (e: PointerEvent) => this.finishPointer(e, true)

  private onStageClick = () => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false
      return
    }
    this.props.onZoom?.(this.state.active)
  }

  componentDidMount() {
    if (typeof window === 'undefined') return
    document.addEventListener('visibilitychange', this.onVisibilityChange)
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null
    this.motionMedia = mq
    if (mq) {
      mq.addEventListener?.('change', this.onMotionChange)
      if (mq.matches) {
        this.setState({ reducedMotion: true })
        return
      }
    }
    this.scheduleTimer()
  }

  componentDidUpdate(prevProps: HeroCarouselProps, prevState: HeroCarouselState) {
    if (typeof window === 'undefined') return
    const wasPaused = this.isPaused(prevState, prevProps)
    const nowPaused = this.isPaused(this.state, this.props)

    if (prevState.cycleKey !== this.state.cycleKey) {
      this.remainingMs = AUTOPLAY_MS
      if (!nowPaused) {
        this.scheduleTimer()
      }
      return
    }

    if (!wasPaused && nowPaused) {
      this.pauseTimer()
    } else if (wasPaused && !nowPaused) {
      this.scheduleTimer()
    }
  }

  componentWillUnmount() {
    this.clearTimer()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange)
    }
    if (this.motionMedia) {
      this.motionMedia.removeEventListener?.('change', this.onMotionChange)
      this.motionMedia = null
    }
  }

  render() {
    const { active, cycleKey, dragOffsetX, isDragging, reducedMotion } = this.state
    const paused = this.isPaused()
    const slides = getHeroSlides(Boolean(this.props.christmas))
    const currentSlide = slides[active]

    return (
      <div
        class="hero-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label="QuixPOS Hardware-Ansichten"
        data-paused={paused ? 'true' : 'false'}
        data-reduced={reducedMotion ? 'true' : 'false'}
        onMouseEnter={() => this.setState({ hovered: true })}
        onMouseLeave={() => this.setState({ hovered: false })}
        onFocusIn={() => this.setState({ focused: true })}
        onFocusOut={(e) => {
          const nextTarget = e.relatedTarget as Node | null
          if (!e.currentTarget.contains(nextTarget)) {
            this.setState({ focused: false })
          }
        }}
        onKeyDown={this.onKeyDown}
      >
        <div class="hero-carousel-glow" aria-hidden="true" />

        <div
          class={`hero-carousel-stage${isDragging ? ' is-dragging' : ''}`}
          onPointerDown={this.onPointerDown}
          onPointerMove={this.onPointerMove}
          onPointerUp={this.onPointerUp}
          onPointerCancel={this.onPointerCancel}
          onClick={this.onStageClick}
          role="button"
          tabIndex={0}
          aria-label={`${currentSlide.label} – Bild vergrößern`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              this.props.onZoom?.(active)
            }
          }}
        >
          {slides.map((slide, index) => {
            const isActive = index === active
            const dragStyle =
              isActive && dragOffsetX !== 0
                ? { transform: `translate3d(${dragOffsetX}px, 0, 0)` }
                : undefined

            return (
              <figure
                key={slide.id}
                class={`hero-carousel-slide${isActive ? ' is-active' : ''}`}
                aria-hidden={!isActive}
                style={dragStyle}
              >
                <picture key={slide.avif} class="hero-carousel-picture">
                  <source
                    type="image/avif"
                    srcSet={`${slide.avifSm} 720w, ${slide.avif} ${slide.width}w`}
                    sizes="(min-width: 900px) 580px, 92vw"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${slide.webpSm} 720w, ${slide.webp} ${slide.width}w`}
                    sizes="(min-width: 900px) 580px, 92vw"
                  />
                  <img
                    class="hero-carousel-img"
                    src={slide.webp}
                    alt={slide.alt}
                    width={slide.width}
                    height={slide.height}
                    loading="eager"
                    decoding="async"
                    fetchPriority={index === 0 ? 'high' : 'low'}
                    draggable={false}
                  />
                </picture>
              </figure>
            )
          })}
        </div>

        <div class="hero-carousel-controls">
          <button
            type="button"
            class="hero-carousel-arrow"
            onClick={this.prev}
            aria-label="Vorherige Ansicht"
          >
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="M12.5 4.5L7 10l5.5 5.5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <div class="hero-carousel-dots" role="tablist" aria-label="Ansicht auswählen">
            {slides.map((slide, index) => {
              const isActive = index === active
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  class={`hero-carousel-dot${isActive ? ' is-active' : ''}`}
                  aria-selected={isActive}
                  aria-label={`${slide.label} (${index + 1} von ${slides.length})`}
                  onClick={() => this.goTo(index)}
                >
                  {isActive && (
                    <span
                      key={cycleKey}
                      class="hero-carousel-dot-fill"
                      style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            class="hero-carousel-arrow"
            onClick={this.next}
            aria-label="Nächste Ansicht"
          >
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
              <path
                d="M7.5 4.5L13 10l-5.5 5.5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    )
  }
}
