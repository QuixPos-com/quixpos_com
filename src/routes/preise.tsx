import { Link } from '../components/Router'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import '../pricing.css'

function CheckIcon() {
  return (
    <span class="matrix-check-icon" aria-hidden="true">
      <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="4.5 10.5 8.5 14.5 15.5 6.5" />
      </svg>
    </span>
  )
}

export function PreiseRoute() {
  return (
    <div class="pricing-page">
      <div class="atmosphere" aria-hidden="true" />

      <SiteHeader />

      <main class="pricing-main">
        <div class="pricing-intro">
          <p class="pricing-kicker">Editionen &amp; Konditionen</p>
          <h1 class="pricing-title">Preise</h1>
          <p class="pricing-lede">
            Drei Betriebsmodelle mit identischem Funktionsumfang – vom
            kostenlosen Einstieg bis zum Betrieb auf eigener Hardware.
          </p>
        </div>

        <section class="pricing-grid" aria-label="QuixPOS Versionen">
          <article class="pricing-card">
            <span class="pricing-tier-tag">Cloud · Geteilt</span>
            <h2 class="pricing-tier-name">Geteilte Cloud-Instanz</h2>
            <div class="pricing-price-block">
              <span class="pricing-amount">0 €</span>
              <span class="pricing-period">Kostenlos</span>
            </div>
            <p class="pricing-desc">
              Sofort startklar auf unserer geteilten Cloud-Infrastruktur zum
              Kennenlernen und für den schnellen Einstieg.
            </p>
            <div class="pricing-card-cta">
              <Link class="btn btn-primary pricing-card-btn" href="/account?plan=free">
                Loslegen
                <span class="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </article>

          <article class="pricing-card pricing-card-featured">
            <span class="pricing-tier-tag">Cloud · Dediziert</span>
            <h2 class="pricing-tier-name">Eigene Cloud-Instanz</h2>
            <div class="pricing-price-block">
              <span class="pricing-amount">9,90 €</span>
              <span class="pricing-period">/ Monat</span>
            </div>
            <p class="pricing-desc">
              Eigene isolierte Cloud-Instanz mit fest reservierten
              Compute-Ressourcen und planbaren Updates.
            </p>
            <div class="pricing-card-cta">
              <Link class="btn pricing-card-btn pricing-card-btn-featured" href="/account?plan=cloud">
                Mieten für 9,90 / Monat
                <span class="btn-arrow" aria-hidden="true">→</span>
              </Link>
              <span class="pricing-cta-note">Jederzeit kündbar.</span>
            </div>
          </article>

          <article class="pricing-card">
            <span class="pricing-tier-tag">Selbst gehostet</span>
            <h2 class="pricing-tier-name">
              On-Premise{' '}
              <span class="pricing-tier-os">Windows, Android oder Linux</span>
            </h2>
            <div class="pricing-price-block">
              <span class="pricing-amount">99 €</span>
              <span class="pricing-period">einmalig,</span>
              <span class="pricing-period-sub">
                beinhaltet 1 Jahr Updates und persönlichen Support
              </span>
            </div>
            <p class="pricing-desc">
              Optimiertes Pure-Rust-Backend ohne Laufzeit-Abhängigkeiten – läuft auf
              Windows, Android und Linux (Intel/x86 &amp; ARM, z. B. Raspberry Pi oder
              AWS EC2) und hostet die Artikelverwaltung direkt mit.
            </p>
            <div class="pricing-card-cta">
              <button type="button" class="btn btn-primary pricing-card-btn" disabled>
                Kaufen für 99,-
                <span class="btn-arrow" aria-hidden="true">→</span>
              </button>
              <span class="pricing-cta-note">
                Bis 1. Juni 2027: kostenlose Beta
              </span>
              <div class="pricing-cta-links">
                <a
                  class="pricing-cta-link"
                  href="/quixPosServer-v0.1.0-x64.msi"
                  download="quixPosServer-v0.1.0-x64.msi"
                >
                  Windows (x64)
                </a>
                <a
                  class="pricing-cta-link"
                  href="/QuixPOSSrvApp-0.1.0-release.apk"
                  download="QuixPOSSrvApp-0.1.0-release.apk"
                >
                  Android (.apk)
                </a>
                <a
                  class="pricing-cta-link"
                  href="/quixPosServer-v0.1.0-aarch64.tar.gz"
                  download="quixPosServer-v0.1.0-aarch64.tar.gz"
                >
                  Linux (ARM64)
                </a>
                <a
                  class="pricing-cta-link"
                  href="/quixPosServer-v0.1.0-x86_64.tar.gz"
                  download="quixPosServer-v0.1.0-x86_64.tar.gz"
                >
                  Linux (x86_64)
                </a>
              </div>
            </div>
          </article>
        </section>

        <p class="pricing-cta-note" style={{ textAlign: 'center', marginTop: '1rem' }}>
          Alle Preise inkl. gesetzlicher Umsatzsteuer. Unternehmen aus dem EU-Ausland mit gültiger
          USt-IdNr. erhalten Netto-Rechnungen (Reverse Charge). Zu jeder Zahlung gibt es eine
          E-Rechnung (ZUGFeRD / XRechnung).
        </p>

        <section class="pricing-matrix-section" aria-labelledby="matrix-heading">
          <h2 class="pricing-matrix-heading" id="matrix-heading">
            Versionsvergleich
          </h2>
          <div
            class="pricing-matrix-wrap"
            tabIndex={0}
            role="region"
            aria-label="Versionsvergleich"
          >
            <table class="pricing-matrix">
              <thead>
                <tr>
                  <th scope="col">Merkmal</th>
                  <th scope="col">Geteilte Cloud-Instanz</th>
                  <th scope="col" class="col-featured">Eigene Cloud-Instanz</th>
                  <th scope="col">On-Premise</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Features</span>
                    <span class="matrix-row-sub">Voller Funktionsumfang ohne Einschränkungen</span>
                  </th>
                  <td>
                    <span class="matrix-check-badge">
                      <CheckIcon />
                      <span>Alle</span>
                    </span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-check-badge">
                      <CheckIcon />
                      <span>Alle</span>
                    </span>
                  </td>
                  <td>
                    <span class="matrix-check-badge">
                      <CheckIcon />
                      <span>Alle</span>
                    </span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Compute-Ressourcen</span>
                  </th>
                  <td>
                    <span class="matrix-value">Geteilt</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">Fest reserviert</span>
                  </td>
                  <td>
                    <span class="matrix-value">Eigenleistung</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Updateintervalle</span>
                  </th>
                  <td>
                    <span class="matrix-value">Festgelegt</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">Planbar</span>
                  </td>
                  <td>
                    <span class="matrix-value">Planbar</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Preisstufenwechsel</span>
                    <span class="matrix-row-sub">Wechsel zwischen allen Preisstufen jederzeit möglich</span>
                  </th>
                  <td>
                    <span class="matrix-value">Jederzeit, jede Richtung</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">Jederzeit, jede Richtung</span>
                  </td>
                  <td>
                    <span class="matrix-value">Jederzeit, jede Richtung</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Daten</span>
                  </th>
                  <td>
                    <span class="matrix-value">EU Datenzentrum</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">EU Datenzentrum</span>
                  </td>
                  <td>
                    <span class="matrix-value">Zuhause oder am anderen Ende der Welt</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Anmeldung</span>
                  </th>
                  <td>
                    <span class="matrix-value">Google Sign-In</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">Google Sign-In</span>
                  </td>
                  <td>
                    <span class="matrix-value">Lokale Passwort-Anmeldung</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Artikelverwaltung (SPA/PWA)</span>
                  </th>
                  <td>
                    <span class="matrix-value">Cloud-gehostet</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">Cloud-gehostet</span>
                  </td>
                  <td>
                    <span class="matrix-value">Direkt vom lokalen Rust-Backend</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <span class="matrix-row-label">Backup</span>
                  </th>
                  <td>
                    <span class="matrix-value">Täglich</span>
                  </td>
                  <td class="col-featured">
                    <span class="matrix-value">Täglich</span>
                  </td>
                  <td>
                    <span class="matrix-value">Nicht automatisch</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

export default PreiseRoute
