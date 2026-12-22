import { Component } from 'preact'
import {
  FALLBACK_ANDROID_APK_FILE,
  FALLBACK_ANDROID_APK_URL,
  resolveLatestAndroidApk,
} from '../apkDownload'
import { Link } from '../components/Router'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'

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

interface IndexRouteState {
  zoom: number | null
  apkUrl: string
  apkFile: string
  apkResolved: boolean
}

export class IndexRoute extends Component<object, IndexRouteState> {
  state: IndexRouteState = {
    zoom: null,
    apkUrl: FALLBACK_ANDROID_APK_URL,
    apkFile: FALLBACK_ANDROID_APK_FILE,
    apkResolved: false,
  }

  private isMountedFlag = false

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.setState({ zoom: null })
  }

  componentDidUpdate(_: object, prev: IndexRouteState) {
    if (typeof document === 'undefined' || prev.zoom === this.state.zoom) return
    const open = this.state.zoom !== null
    const wasOpen = prev.zoom !== null
    if (open === wasOpen) return
    const body = document.body.style
    if (open) {
      // Compensate the vanishing scrollbar so the page underneath doesn't shift.
      const bar = window.innerWidth - document.documentElement.clientWidth
      body.paddingRight = bar > 0 ? `${bar}px` : ''
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.documentElement.style.overflow = ''
      body.paddingRight = ''
    }
  }

  private observer: IntersectionObserver | null = null

  componentDidMount() {
    this.isMountedFlag = true
    window.addEventListener('keydown', this.onKeyDown)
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
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    )

    targets.forEach((el) => this.observer?.observe(el))
  }

  componentWillUnmount() {
    this.isMountedFlag = false
    window.removeEventListener('keydown', this.onKeyDown)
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
                uixPOS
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
                  <span>Windows-Server Beta herunterladen</span>
                  <span class="hero-download-meta">v0.1.0 · x64</span>
                </a>
                <a
                  class="hero-download-link"
                  href="/QuixPOSSrvApp-0.1.0-release.apk"
                  download="QuixPOSSrvApp-0.1.0-release.apk"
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
                  <span>Android-Server Beta herunterladen</span>
                  <span class="hero-download-meta">v0.1.0 · .apk</span>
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
                  <span>Android-App herunterladen</span>
                  <span class="hero-download-meta">.apk · arm64</span>
                </a>
              </div>
            </div>

            <div class="hero-visual" aria-hidden="true">
              <div class="pos-stage">
                <div class="pos-glow" />
                <div class="pos-device">
                  <div class="pos-bezel">
                    <div class="pos-screen">
                      <div class="pos-topbar">
                        <span>Kasse 1</span>
                        <span class="pos-time">14:32</span>
                      </div>
                      <div class="pos-ticket">
                        <div class="pos-line">
                          <span>Espresso</span><span>2,80 €</span>
                        </div>
                        <div class="pos-line">
                          <span>Croissant</span><span>3,20 €</span>
                        </div>
                        <div class="pos-line">
                          <span>Orangensaft</span><span>3,50 €</span>
                        </div>
                        <div class="pos-total">
                          <span>Summe</span><span>9,50 €</span>
                        </div>
                      </div>
                      <div class="pos-keys">
                        <div class="pos-actions">
                          <span class="pos-key">Beleg Parken</span>
                          <span class="pos-key">Rabatt</span>
                          <span class="pos-key pos-key-danger">Stornieren</span>
                        </div>
                        <div class="pos-pay">
                          <span class="pos-key pos-key-pay">Bar</span>
                          <span class="pos-key pos-key-pay">Karte</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="pos-stand" />
                </div>
              </div>
            </div>
          </section>

          <section class="section basics" id="grundlagen">
            <div class="section-inner">
              <h2>Was QuixPOS ist</h2>
              <p>
                QuixPOS ist ein KassenSichV-konformes Kassensystem.
                Erhältlich als Android-App oder im Browser als Web Anwendung.
                Am POS kassierst du, in der Artikelverwaltung pflegst du dein
                Sortiment. Unterstützt werden USB- und SD-TSE
                sowie die Kartenterminals SumUp Air, Lite und Solo oder O.P.I.-kompatible Terminals.
              </p>
              <ul class="basics-list">
                <li>
                  <strong>Verkauf am Tresen</strong>
                  Bonieren, Summen, Belege - die Kasse bleibt übersichtlich.
                </li>
                <li>
                  <strong>Artikelstamm</strong>
                  Preise und Produkte zentral pflegen, auch für den Einstieg
                  kostenlos.
                </li>
                <li>
                  <strong>Sofort startklar</strong>
                  Demo ausprobieren oder direkt mit dem eigenen Shop beginnen.
                </li>
              </ul>
              <div class="infographics">
                {INFOGRAPHICS.map((img, i) => (
                  <button
                    type="button"
                    class="infographic-btn"
                    aria-label={`${img.alt} vergrößern`}
                    onClick={() => this.setState({ zoom: i })}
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
                  <span class="path-title">Demo POS</span>
                  <span class="path-text">
                    Eine nutzbare Kassendemonstration im kleinen Maßstab - so
                    fühlt sich QuixPOS am Tresen an.
                  </span>
                  <span class="path-cta">Demo starten →</span>
                </a>

                <a class="path path-alt" href="https://dashdemo.quixpos.com" target="_blank" rel="noopener noreferrer">
                  <span class="path-kicker">dashdemo.quixpos.com</span>
                  <span class="path-title">Demo Artikelverwaltung</span>
                  <span class="path-text">
                    Sortiment und Preise verwalten - für einfache Shops kostenlos
                    nutzbar.
                  </span>
                  <span class="path-cta">Dashboard öffnen →</span>
                </a>
              </div>
            </div>
          </section>
        </main>

        {this.state.zoom !== null && (
          <div
            class="lightbox"
            role="dialog"
            aria-modal="true"
            onClick={() => this.setState({ zoom: null })}
          >
            <button
              type="button"
              class="lightbox-close"
              aria-label="Schließen"
              onClick={() => this.setState({ zoom: null })}
            >
              ×
            </button>
            <img
              src={INFOGRAPHICS[this.state.zoom].src}
              alt={INFOGRAPHICS[this.state.zoom].alt}
            />
          </div>
        )}

        <SiteFooter />
      </div>
    )
  }
}

export default IndexRoute
