import type { ComponentChildren } from 'preact'
import { Pos } from './PosText'
import { Link } from './Router'

export function SiteHeader({ actions }: { actions?: ComponentChildren }) {
  return (
    <header class="site-header">
      <Link class="logo" href="/" aria-label="QuixPOS.com Startseite">
        <span>
          Quix<Pos />.com
        </span>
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
        <Link class="nav-link-docs" href="/bugs">
          Bug melden
        </Link>
        <Link class="nav-link-docs" href="/account">
          Konto
        </Link>
      </nav>
      <div class="header-actions">{actions}</div>
    </header>
  )
}
