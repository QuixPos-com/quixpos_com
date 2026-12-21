import type { ComponentChildren } from 'preact'
import { Link } from './Router'

export function SiteHeader({ actions }: { actions?: ComponentChildren }) {
  return (
    <header class="site-header">
      <Link class="logo" href="/" aria-label="QuixPOS Startseite">
        <img
          class="logo-mark"
          src="/quixpos-logo-chromatic.svg"
          alt=""
          width="28"
          height="28"
          aria-hidden="true"
        />
        QuixPOS
      </Link>
      <nav class="nav" aria-label="Hauptnavigation">
        <Link class="nav-link-docs" href="/preise">
          Preise
        </Link>
        <Link class="nav-link-docs" href="/docs">
          Dokumentation
        </Link>
        <Link class="nav-link-docs" href="/3d">
          3D Showroom
        </Link>
        <Link class="nav-link-docs" href="/account">
          Konto
        </Link>
      </nav>
      <div class="header-actions">{actions}</div>
    </header>
  )
}
