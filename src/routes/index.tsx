import { Component, createRef } from 'preact'
import {
  FALLBACK_ANDROID_APK_FILE,
  FALLBACK_ANDROID_APK_URL,
  resolveLatestAndroidApk,
} from '../apkDownload'
import {
  HeroCarousel,
  getHeroSlides,
  isChristmasChestSeason,
} from '../components/HeroCarousel'
import { Pos } from '../components/PosText'
import { Link, navigate } from '../components/Router'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import {
  HERO_VIDEOS,
  extractVideoSlugFromPath,
  findHeroVideoIndexBySlug,
} from '../videos'
import type { RouteComponentProps } from './routeMap'

const INFOGRAPHICS = [
  {
    src: '/infographics/01-pos-physical-setup.svg',
    alt: 'Physischer Aufbau eines QuixPOS-Kassenplatzes',
  },
  {
    src: '/infographics/02-software-architecture.svg',
    alt: 'Software-Architektur von QuixPOS',
  },
]

const OTHER_SERVER_DOWNLOADS = [
  {
    href: '/QuixPOSSrvApp-0.1.0-release.apk',
    download: 'QuixPOSSrvApp-0.1.0-release.apk',
    label: 'Android Server',
    meta: 'v0.1.0 · .apk',
    icon: 'android' as const,
  },
  {
    href: '/quixPosServer-v0.1.0-aarch64.tar.gz',
    download: 'quixPosServer-v0.1.0-aarch64.tar.gz',
    label: 'Linux Server',
    meta: 'v0.1.0 · ARM64',
    icon: 'linux' as const,
  },
  {
    href: '/quixPosServer-v0.1.0-x86_64.tar.gz',
    download: 'quixPosServer-v0.1.0-x86_64.tar.gz',
    label: 'Linux Server',
    meta: 'v0.1.0 · x86_64',
    icon: 'linux' as const,
  },
] as const

type ZoomGroup = 'hero' | 'infographics' | 'videos'

interface ZoomState {
  group: ZoomGroup
  index: number
}

interface IndexRouteState {
  zoom: ZoomState | null
  christmas: boolean
  moreDownloadsOpen: boolean
  apkUrl: string
  apkFile: string
  apkResolved: boolean
}

const WHEEL_NAV_COOLDOWN_MS = 320
const LIGHTBOX_SWIPE_THRESHOLD_PX = 48

function resolveVideoIndexFromProps(props: RouteComponentProps): number {
  const slug = props.params?.videoId ?? extractVideoSlugFromPath(props.currentPath)
  return findHeroVideoIndexBySlug(slug)
}

export class IndexRoute extends Component<RouteComponentProps, IndexRouteState> {
  constructor(props: RouteComponentProps) {
    super(props)
    const videoIndex = resolveVideoIndexFromProps(props)
    this.state = {
      zoom: videoIndex >= 0 ? { group: 'videos', index: videoIndex } : null,
      christmas: false,
      moreDownloadsOpen: false,
      apkUrl: FALLBACK_ANDROID_APK_URL,
      apkFile: FALLBACK_ANDROID_APK_FILE,
      apkResolved: false,
    }
  }

  private isMountedFlag = false
  private carouselRef = createRef<HeroCarousel>()
  private lightboxRef = createRef<HTMLDivElement>()
  private videoRef = createRef<HTMLVideoElement>()
  private moreDownloadsRef = createRef<HTMLDivElement>()
  private lastWheelNavAt = 0
  private wheelAccum = 0
  private wheelResetTimer: number | null = null
  private lightboxPointerId: number | null = null
  private lightboxStartX = 0
  private lightboxStartY = 0
  private lightboxSwiped = false
  private initialSeekApplied = false

  private getZoomItems(group: ZoomGroup) {
    if (group === 'hero') {
      return getHeroSlides(this.state.christmas).map((s) => ({
        kind: 'image' as const,
        embed: false,
        src: s.webp,
        avif: s.avif,
        poster: undefined,
        chaptersVtt: undefined,
        alt: s.alt,
        label: s.label,
        transparent: true,
        width: undefined,
        height: undefined,
      }))
    }
    if (group === 'videos') {
      return HERO_VIDEOS.map((v) => ({
        kind: 'video' as const,
        embed: Boolean(v.embed),
        src: v.src,
        avif: undefined,
        poster: v.poster,
        chaptersVtt: v.chaptersVtt,
        alt: v.alt,
        label: v.title,
        transparent: false,
        width: v.width,
        height: v.height,
      }))
    }
    return INFOGRAPHICS.map((img) => ({
      kind: 'image' as const,
      embed: false,
      src: img.src,
      avif: undefined,
      poster: undefined,
      chaptersVtt: undefined,
      alt: img.alt,
      label: img.alt,
      transparent: false,
      width: undefined,
      height: undefined,
    }))
  }

  private setZoomIndex = (nextIndex: number) => {
    const { zoom } = this.state
    if (!zoom) return
    const items = this.getZoomItems(zoom.group)
    const count = items.length
    const wrapped = ((nextIndex % count) + count) % count
    if (zoom.group === 'hero') {
      this.carouselRef.current?.goTo(wrapped)
    } else if (zoom.group === 'videos') {
      navigate(HERO_VIDEOS[wrapped].route, true, false)
    }
    this.setState({ zoom: { group: zoom.group, index: wrapped } })
  }

  private stepZoom = (delta: number) => {
    const { zoom } = this.state
    if (!zoom) return
    this.setZoomIndex(zoom.index + delta)
  }

  private closeZoom = () => {
    const shouldLeaveVideoRoute =
      this.state.zoom?.group === 'videos' && resolveVideoIndexFromProps(this.props) >= 0
    this.setState({ zoom: null })
    if (shouldLeaveVideoRoute) {
      navigate('/', false, false)
    }
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.state.zoom === null) {
      if (e.key === 'Escape' && this.state.moreDownloadsOpen) {
        this.setState({ moreDownloadsOpen: false })
      }
      return
    }
    if (e.key === 'Escape') {
      this.closeZoom()
      return
    }
    if (this.state.zoom.group === 'videos') return
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      this.stepZoom(1)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      this.stepZoom(-1)
    }
  }

  private onDocumentPointerDown = (e: PointerEvent) => {
    if (!this.state.moreDownloadsOpen) return
    const target = e.target as Node | null
    if (target && !this.moreDownloadsRef.current?.contains(target)) {
      this.setState({ moreDownloadsOpen: false })
    }
  }

  private onLightboxWheel = (e: WheelEvent) => {
    if (this.state.zoom === null) return
    e.preventDefault()
    if (this.state.zoom.group === 'videos') return
    const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (rawDelta === 0) return

    const now = Date.now()
    if (now - this.lastWheelNavAt < WHEEL_NAV_COOLDOWN_MS) {
      return
    }

    // Accumulate small trackpad ticks so gentle scrolling triggers cleanly without accidental misfires
    this.wheelAccum += rawDelta
    if (this.wheelResetTimer !== null) {
      window.clearTimeout(this.wheelResetTimer)
    }
    this.wheelResetTimer = window.setTimeout(() => {
      this.wheelAccum = 0
      this.wheelResetTimer = null
    }, 180)

    if (Math.abs(this.wheelAccum) >= 24) {
      const dir = this.wheelAccum > 0 ? 1 : -1
      this.wheelAccum = 0
      this.lastWheelNavAt = now
      this.stepZoom(dir)
    }
  }

  private onLightboxPointerDown = (e: PointerEvent) => {
    if (this.state.zoom?.group === 'videos') return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    this.lightboxPointerId = e.pointerId
    this.lightboxStartX = e.clientX
    this.lightboxStartY = e.clientY
    this.lightboxSwiped = false
  }

  private onLightboxPointerUp = (e: PointerEvent) => {
    if (this.lightboxPointerId !== e.pointerId) return
    const dx = e.clientX - this.lightboxStartX
    const dy = e.clientY - this.lightboxStartY
    this.lightboxPointerId = null
    if (Math.abs(dx) >= LIGHTBOX_SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      this.lightboxSwiped = true
      this.stepZoom(dx < 0 ? 1 : -1)
    }
  }

  private onLightboxPointerCancel = (e: PointerEvent) => {
    if (this.lightboxPointerId === e.pointerId) {
      this.lightboxPointerId = null
    }
  }

  private attachLightboxWheel(attach: boolean) {
    if (typeof window === 'undefined') return
    if (attach) {
      window.addEventListener('wheel', this.onLightboxWheel, { passive: false })
    } else {
      window.removeEventListener('wheel', this.onLightboxWheel)
    }
  }

  private onVideoLoadedMetadata = (e: Event) => {
    if (this.initialSeekApplied || typeof window === 'undefined') return
    this.initialSeekApplied = true
    const raw = new URLSearchParams(window.location.search).get('t')
    if (!raw) return
    const sec = Number(raw)
    const video = e.currentTarget as HTMLVideoElement | null
    if (video && Number.isFinite(sec) && sec > 0 && sec < video.duration) {
      video.currentTime = sec
    }
  }

  private onVideoEnded = () => {
    const { zoom } = this.state
    if (zoom?.group === 'videos' && zoom.index < HERO_VIDEOS.length - 1) {
      this.setZoomIndex(zoom.index + 1)
    }
  }

  private applyLightboxScrollLock(open: boolean) {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    const body = document.body.style
    if (open) {
      // Compensate the vanishing scrollbar so the page underneath doesn't shift.
      const bar = window.innerWidth - document.documentElement.clientWidth
      body.paddingRight = bar > 0 ? `${bar}px` : ''
      document.documentElement.style.overflow = 'hidden'
      this.attachLightboxWheel(true)
      this.lightboxRef.current?.focus({ preventScroll: true })
    } else {
      this.attachLightboxWheel(false)
      document.documentElement.style.overflow = ''
      body.paddingRight = ''
      this.wheelAccum = 0
    }
  }

  componentDidUpdate(prevProps: RouteComponentProps, prev: IndexRouteState) {
    if (
      prevProps.currentPath !== this.props.currentPath ||
      prevProps.params?.videoId !== this.props.params?.videoId
    ) {
      const routeVideoIndex = resolveVideoIndexFromProps(this.props)
      if (routeVideoIndex >= 0) {
        if (this.state.zoom?.group !== 'videos' || this.state.zoom.index !== routeVideoIndex) {
          this.setState({ zoom: { group: 'videos', index: routeVideoIndex } })
          return
        }
      } else if (this.state.zoom?.group === 'videos') {
        this.setState({ zoom: null })
        return
      }
    }

    if (typeof document === 'undefined' || prev.zoom === this.state.zoom) return
    if (
      prev.zoom?.group === 'videos' &&
      this.state.zoom?.group === 'videos' &&
      prev.zoom.index !== this.state.zoom.index
    ) {
      const video = this.videoRef.current
      if (video) {
        if (!HERO_VIDEOS[prev.zoom.index]?.embed) {
          video.load()
        }
        void video.play().catch(() => {})
      }
    }
    const open = this.state.zoom !== null
    const wasOpen = prev.zoom !== null
    if (open === wasOpen) return
    this.applyLightboxScrollLock(open)
  }

  private observer: IntersectionObserver | null = null

  componentDidMount() {
    this.isMountedFlag = true
    if (isChristmasChestSeason()) {
      this.setState({ christmas: true })
    }
    if (this.state.zoom !== null) {
      this.applyLightboxScrollLock(true)
    }
    window.addEventListener('keydown', this.onKeyDown)
    document.addEventListener('pointerdown', this.onDocumentPointerDown)
    void resolveLatestAndroidApk().then((apk) => {
      if (this.isMountedFlag) {
        this.setState({ apkUrl: apk.href, apkFile: apk.file, apkResolved: true })
      }
    })
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return
    }

    const targets = document.querySelectorAll<HTMLElement>(
      '.basics .section-inner, .next .section-inner, .site-footer',
    )
    targets.forEach((el) => el.classList.add('reveal'))

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            this.observer?.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.02, rootMargin: '0px 0px -2% 0px' },
    )

    targets.forEach((el) => this.observer?.observe(el))
  }

  componentWillUnmount() {
    this.isMountedFlag = false
    window.removeEventListener('keydown', this.onKeyDown)
    document.removeEventListener('pointerdown', this.onDocumentPointerDown)
    this.attachLightboxWheel(false)
    if (this.wheelResetTimer !== null) {
      window.clearTimeout(this.wheelResetTimer)
      this.wheelResetTimer = null
    }
    document.documentElement.style.overflow = ''
    document.body.style.paddingRight = ''
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }
  }

  render() {
    return (
      <div class="landing-container">
        <div class="atmosphere" aria-hidden="true" />

        <SiteHeader />

        <main>
          <section class="hero" aria-labelledby="brand">
            <div class="hero-copy">
              <p class="brand" id="brand" aria-label="QuixPOS">
                <img
                  class="brand-logo"
                  src="/quixpos-logo-chromatic.svg"
                  alt="Q"
                  width="72"
                  height="72"
                />
                <span>
                  uix<Pos />
                </span>
              </p>
              <h1 class="headline">Kasse.</h1>
              <p class="lede">
                Das effiziente Kassensystem für den Einzelhandel.
              </p>
              <div class="cta-group">
                <Link class="btn btn-primary" href="/3d">
                  3D Showroom
                  <span class="btn-arrow" aria-hidden="true">→</span>
                </Link>
              </div>
              <div class="hero-downloads">
                <a
                  class="hero-download-link"
                  href="/quixPosServer-v0.1.0-x64.msi"
                  download="quixPosServer-v0.1.0-x64.msi"
                >
                  <svg
                    class="hero-download-icon"
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M3 5.5L10.2 4.5v6.9H3V5.5zm8.4-1.2L21 3v8.4h-9.6V4.3zM3 12.6h7.2v6.9L3 18.5v-5.9zm8.4 0H21V21l-9.6-1.3v-7.1z" />
                  </svg>
                  <span>Windows Server</span>
                  <span class="hero-download-meta">v0.1.0 · x64</span>
                </a>
                <a
                  class="hero-download-link"
                  href={this.state.apkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`QuixPOS Android APK herunterladen (${this.state.apkFile})`}
                  onClick={async (e) => {
                    if (!this.state.apkResolved) {
                      e.preventDefault()
                      const apk = await resolveLatestAndroidApk()
                      if (this.isMountedFlag) {
                        this.setState({ apkUrl: apk.href, apkFile: apk.file, apkResolved: true })
                      }
                      window.location.href = apk.href
                    }
                  }}
                >
                  <svg
                    class="hero-download-icon"
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
                  </svg>
                  <span>
                    Android <Pos />
                  </span>
                  <span class="hero-download-meta">.apk · arm64</span>
                </a>
                <div class="hero-downloads-more" ref={this.moreDownloadsRef}>
                  <button
                    type="button"
                    class={`hero-download-link hero-download-more-trigger${this.state.moreDownloadsOpen ? ' is-open' : ''}`}
                    aria-expanded={this.state.moreDownloadsOpen}
                    aria-haspopup="menu"
                    onClick={() =>
                      this.setState((prev) => ({
                        moreDownloadsOpen: !prev.moreDownloadsOpen,
                      }))
                    }
                  >
                    <svg
                      class="hero-download-icon"
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 3v12" />
                      <path d="M7 10l5 5 5-5" />
                      <path d="M4 20h16" />
                    </svg>
                    <span>Weitere Downloads</span>
                    <svg
                      class="hero-download-chevron"
                      viewBox="0 0 20 20"
                      width="15"
                      height="15"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5.5 7.5L10 12l4.5-4.5"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </button>
                  {this.state.moreDownloadsOpen && (
                    <div
                      class="hero-downloads-popper"
                      role="menu"
                      aria-label="Weitere Downloads"
                    >
                      {OTHER_SERVER_DOWNLOADS.map((item) => (
                        <a
                          key={item.href}
                          class="hero-downloads-popper-item"
                          role="menuitem"
                          href={item.href}
                          download={item.download}
                          onClick={() => this.setState({ moreDownloadsOpen: false })}
                        >
                          {item.icon === 'android' ? (
                            <svg
                              class="hero-download-icon"
                              viewBox="0 0 24 24"
                              width="17"
                              height="17"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
                            </svg>
                          ) : (
                            <svg
                              class="hero-download-icon"
                              viewBox="0 0 24 24"
                              width="16"
                              height="16"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <rect x="3" y="4" width="18" height="16" rx="2.5" />
                              <path d="M7.5 9.5L10.5 12l-3 2.5" />
                              <path d="M13 14.5h3.5" />
                            </svg>
                          )}
                          <span class="hero-downloads-popper-label">{item.label}</span>
                          <span class="hero-download-meta">{item.meta}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div class="hero-videos" aria-label="Einführungsvideos">
                {HERO_VIDEOS.map((video, index) => (
                  <a
                    key={video.slug}
                    href={video.route}
                    class="hero-video-btn"
                    aria-label={`${video.alt} abspielen (${video.duration})`}
                    onClick={(e) => {
                      if (e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) {
                        return
                      }
                      e.preventDefault()
                      this.setState({ zoom: { group: 'videos', index } })
                      navigate(video.route, false, false)
                    }}
                  >
                    <svg
                      class="hero-video-icon"
                      viewBox="0 0 24 20"
                      width="22"
                      height="18"
                      fill="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="1.25"
                        y="1.25"
                        width="21.5"
                        height="17.5"
                        rx="3.75"
                        stroke="currentColor"
                        stroke-width="1.8"
                      />
                      <path
                        d="M9.75 6.4L15.75 10l-6 3.6V6.4z"
                        fill="currentColor"
                      />
                    </svg>
                    <span>{video.title}</span>
                    <span class="hero-video-duration">{video.duration}</span>
                  </a>
                ))}
              </div>
              <div class="hero-play-beta" aria-label="QuixPOS Beta über Google Play testen">
                <div class="hero-play-beta-head">
                  <span class="hero-play-beta-tag">Beta</span>
                  <span class="hero-play-beta-title">
                    Quix<Pos /> über Google Play testen
                  </span>
                </div>
                <p class="hero-play-beta-note">
                  2 Schritte mit demselben Google-Konto
                </p>
                <ol class="hero-play-steps">
                  <li>
                    <span class="hero-play-step-num" aria-hidden="true">1</span>
                    <div class="hero-play-step-body">
                      <a
                        class="hero-play-step-link"
                        href="https://groups.google.com/g/quixpos-beta"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span class="hero-play-step-link-label">
                          Nimm am Beta Test teil
                        </span>
                        <span class="hero-play-step-arrow" aria-hidden="true">↗</span>
                      </a>
                      <span class="hero-play-step-hint">
                        Dort auf „Gruppe beitreten“ klicken
                      </span>
                    </div>
                  </li>
                  <li>
                    <span class="hero-play-step-num" aria-hidden="true">2</span>
                    <div class="hero-play-step-body">
                      <a
                        class="hero-play-badge"
                        href="https://play.google.com/apps/testing/com.pos420"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="QuixPOS Testversion bei Google Play freischalten und installieren"
                      >
                        <img
                          class="hero-play-badge-img"
                          src="/google-play-badge-de.png"
                          alt="Jetzt bei Google Play"
                          width="239"
                          height="71"
                        />
                      </a>
                      <span class="hero-play-step-hint">
                        „Tester werden“ → „Bei Google Play herunterladen“
                      </span>
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            <div class="hero-visual">
              <HeroCarousel
                ref={this.carouselRef}
                paused={this.state.zoom !== null}
                christmas={this.state.christmas}
                onZoom={(index: number) =>
                  this.setState({ zoom: { group: 'hero', index } })
                }
              />
            </div>
          </section>

          <section class="section basics" id="grundlagen">
            <div class="section-inner">
              <h2>
                Was Quix<Pos /> ist
              </h2>
              <p>
                Quix<Pos /> ist ein KassenSichV-konformes Kassensystem für den Einzelhandel.
                Die Kasse läuft im Browser als Web-App oder als Android-App.
                Unterstützt werden USB- und SD-TSEs sowie Kartenterminals von SumUp
                (Air, Lite, Solo) und O.P.I.-kompatible Terminals.
              </p>
              <ul class="basics-list">
                <li>
                  <strong>Kasse &amp; Artikelverwaltung aus einem Guss</strong>
                  Am <Pos /> schnell bonieren, in der Artikelverwaltung Sortiment und Preise
                  pflegen – in der Android-<Pos />-App ist alles direkt über einen eigenen Tab
                  erreichbar. Die Datenbank läuft wahlweise direkt auf dem <Pos />-Gerät, auf
                  einem lokalen Server oder als Cloud-Dienst.
                </li>
                <li>
                  <strong>In Sekunden per Bonjour &amp; PIN verbunden</strong>
                  Kasse und Backend finden sich im lokalen Netzwerk automatisch über Bonjour
                  und werden sicher per PIN gekoppelt.
                </li>
                <li>
                  <strong>Optimiertes Backend – Cloud oder On-Premises</strong>
                  Kostenlos in der geteilten Cloud starten, für 9,90 €/Monat auf einer eigenen
                  Instanz betreiben oder On-Premises auf Windows, Android oder Linux (x86 &amp;
                  ARM, z. B. Raspberry Pi) hosten – dank Pure-Rust-Backend läuft das System
                  auch auf einfacher Hardware schnell. On-Premises ist bis Mitte 2027
                  kostenlos nutzbar (danach 99 € einmalig).
                </li>
                <li>
                  <strong>Optionale tiefe KI-Integration</strong>
                  Das Backend bietet eine optionale, tiefe KI-Integration, die typische
                  Aufgaben um das 1.000-Fache beschleunigt – bei Kosten im Sub-Cent-Bereich.
                </li>
              </ul>
              <div class="infographics">
                {INFOGRAPHICS.map((img, i) => (
                  <button
                    type="button"
                    class="infographic-btn"
                    aria-label={`${img.alt} vergrößern`}
                    onClick={() => this.setState({ zoom: { group: 'infographics', index: i } })}
                  >
                    <img src={img.src} alt={img.alt} loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section class="section next" id="naechste-schritte">
            <div class="section-inner">
              <h2>Wohin als Nächstes?</h2>
              <p class="section-lede">
                Sie können hier auch das Zusammenspiel zwischen
                Artikelverwaltung und Kasse testen.
              </p>

              <div class="paths">
                <a class="path" href="https://posdemo.quixpos.com" target="_blank" rel="noopener noreferrer">
                  <span class="path-kicker">posdemo.quixpos.com</span>
                  <span class="path-title">
                    Demo <Pos />
                  </span>
                  <span class="path-text">
                    Eine nutzbare Kassendemonstration im kleinen Maßstab – so
                    fühlt sich Quix<Pos /> am Tresen an.
                  </span>
                  <span class="path-cta">Demo starten →</span>
                </a>

                <a class="path path-alt" href="https://dashdemo.quixpos.com" target="_blank" rel="noopener noreferrer">
                  <span class="path-kicker">dashdemo.quixpos.com</span>
                  <span class="path-title">Demo Artikelverwaltung</span>
                  <span class="path-text">
                    Sortiment und Preise in der Web-App verwalten – für einfache
                    Shops kostenlos nutzbar.
                  </span>
                  <span class="path-cta">Dashboard öffnen →</span>
                </a>
              </div>
            </div>
          </section>
        </main>

        {this.state.zoom !== null && (() => {
          const items = this.getZoomItems(this.state.zoom.group)
          const current = items[this.state.zoom.index]
          const hasMultiple = items.length > 1
          const isVideo = current.kind === 'video'

          return (
            <div
              ref={this.lightboxRef}
              class="lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={isVideo ? current.alt : 'Bildansicht'}
              tabIndex={-1}
              onClick={(e) => {
                if (this.lightboxSwiped) {
                  this.lightboxSwiped = false
                  return
                }
                if (e.target === e.currentTarget) {
                  this.closeZoom()
                }
              }}
              onPointerDown={this.onLightboxPointerDown}
              onPointerUp={this.onLightboxPointerUp}
              onPointerCancel={this.onLightboxPointerCancel}
            >
              <button
                type="button"
                class="lightbox-close"
                aria-label="Schließen"
                onClick={this.closeZoom}
              >
                ×
              </button>

              {hasMultiple && (
                <button
                  type="button"
                  class="lightbox-nav lightbox-nav-prev"
                  aria-label={isVideo ? 'Vorheriges Video' : 'Vorheriges Bild'}
                  onClick={(e) => {
                    e.stopPropagation()
                    this.stepZoom(-1)
                  }}
                >
                  <svg viewBox="0 0 20 20" width="22" height="22" fill="none" aria-hidden="true">
                    <path
                      d="M12.5 4.5L7 10l5.5 5.5"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
              )}

              <div
                class="lightbox-stage"
                key={isVideo ? 'videos' : `${this.state.zoom.group}-${this.state.zoom.index}`}
                onClick={(e) => e.stopPropagation()}
              >
                {isVideo ? (
                  current.embed ? (() => {
                    let embedSrc = current.src
                    if (typeof window !== 'undefined') {
                      const rawT = new URLSearchParams(window.location.search).get('t')
                      const sec = rawT ? Math.floor(Number(rawT)) : 0
                      if (Number.isFinite(sec) && sec > 0) {
                        embedSrc = `${embedSrc}${embedSrc.includes('?') ? '&' : '?'}start=${sec}`
                      }
                    }
                    return (
                      <iframe
                        key={embedSrc}
                        class="lightbox-iframe"
                        width={current.width}
                        height={current.height}
                        src={embedSrc}
                        title={current.alt}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    )
                  })() : (
                    <video
                      ref={this.videoRef}
                      class="lightbox-video"
                      src={current.src}
                      poster={current.poster}
                      width={current.width}
                      height={current.height}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      aria-label={current.alt}
                      onLoadedMetadata={this.onVideoLoadedMetadata}
                      onEnded={this.onVideoEnded}
                    >
                      {current.chaptersVtt && (
                        <track
                          key={current.chaptersVtt}
                          kind="chapters"
                          src={current.chaptersVtt}
                          srcLang="de"
                          label="Kapitel"
                          default
                        />
                      )}
                    </video>
                  )
                ) : current.avif ? (
                  <picture class="lightbox-picture">
                    <source type="image/avif" srcSet={current.avif} />
                    <img
                      class={current.transparent ? 'lightbox-img-transparent' : undefined}
                      src={current.src}
                      alt={current.alt}
                      draggable={false}
                    />
                  </picture>
                ) : (
                  <img src={current.src} alt={current.alt} draggable={false} />
                )}
              </div>

              {hasMultiple && (
                <button
                  type="button"
                  class="lightbox-nav lightbox-nav-next"
                  aria-label={isVideo ? 'Nächstes Video' : 'Nächstes Bild'}
                  onClick={(e) => {
                    e.stopPropagation()
                    this.stepZoom(1)
                  }}
                >
                  <svg viewBox="0 0 20 20" width="22" height="22" fill="none" aria-hidden="true">
                    <path
                      d="M7.5 4.5L13 10l-5.5 5.5"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
              )}

              {hasMultiple && (
                <div
                  class={`lightbox-dots${isVideo ? ' lightbox-video-tabs' : ''}`}
                  role="tablist"
                  aria-label={isVideo ? 'Video auswählen' : 'Bild auswählen'}
                  onClick={(e) => e.stopPropagation()}
                >
                  {items.map((item, idx) =>
                    isVideo ? (
                      <button
                        key={item.src}
                        type="button"
                        role="tab"
                        class={`lightbox-video-tab${idx === this.state.zoom!.index ? ' is-active' : ''}`}
                        aria-selected={idx === this.state.zoom!.index}
                        onClick={() => this.setZoomIndex(idx)}
                      >
                        {item.label}
                      </button>
                    ) : (
                      <button
                        key={item.src}
                        type="button"
                        role="tab"
                        class={`lightbox-dot${idx === this.state.zoom!.index ? ' is-active' : ''}`}
                        aria-selected={idx === this.state.zoom!.index}
                        aria-label={`${item.label} (${idx + 1} von ${items.length})`}
                        onClick={() => this.setZoomIndex(idx)}
                      />
                    ),
                  )}
                </div>
              )}
            </div>
          )
        })()}

        <SiteFooter />
      </div>
    )
  }
}

export default IndexRoute
