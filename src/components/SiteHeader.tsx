import type { ComponentChildren } from 'preact'
import { Pos } from './PosText'
import { Link, useCurrentPath } from './Router'

const NAV_ITEMS = [
  { href: '/preise', label: 'Preise', match: (p: string) => p === '/preise' || p === '/pricing' },
  { href: '/docs', label: 'Dokumentation', match: (p: string) => p === '/docs' || p.startsWith('/docs/') },
  { href: '/blog', label: 'Blog', match: (p: string) => p === '/blog' || p.startsWith('/blog/') },
  { href: '/3d', label: '3D Showroom', match: (p: string) => p === '/3d' },
  { href: '/bugs', label: 'Bug melden', match: (p: string) => p === '/bugs' || p === '/bug' },
  { href: '/account', label: 'Konto', match: (p: string) => p === '/account' },
] as const

export function SiteHeader({ actions }: { actions?: ComponentChildren }) {
  const currentPath = useCurrentPath()

  return (
    <header class="site-header">
      <Link class="logo" href="/" aria-label="QuixPOS.com Startseite">
        <span>
          Quix<Pos />.com
        </span>
      </Link>
      <nav class="nav" aria-label="Hauptnavigation">
        {NAV_ITEMS.map((item) => {
          const active = item.match(currentPath)
          return (
            <Link
              key={item.href}
              class={active ? 'nav-link-docs nav-link-active' : 'nav-link-docs'}
              href={item.href}
              aria-current={active ? 'page' : undefined}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div class="header-actions">{actions}</div>
    </header>
  )
}
