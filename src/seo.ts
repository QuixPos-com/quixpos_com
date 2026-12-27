export const SITE_URL = 'https://quixpos.com'
export const SITE_NAME = 'QuixPOS'

export interface DocMetaLookupResult {
  id: string
  title: string
  description: string
  categoryTitle: string
}

export type DocMetaLookup = (pageId: string) => DocMetaLookupResult | null

let registeredDocLookup: DocMetaLookup | null = null

export function registerDocMetaLookup(lookup: DocMetaLookup): void {
  registeredDocLookup = lookup
}

export interface SocialImageMeta {
  url: string
  type: string
  width: number
  height: number
  alt: string
}

export interface PageMeta {
  title: string
  description: string
  canonicalUrl: string
  robots: string
  ogType: 'website' | 'article'
  image: SocialImageMeta
  jsonLd?: Record<string, unknown>
}

export const DEFAULT_SOCIAL_IMAGE: SocialImageMeta = {
  url: `${SITE_URL}/og-image.png`,
  type: 'image/png',
  width: 1200,
  height: 630,
  alt: 'QuixPOS – Das effiziente Kassensystem für den Einzelhandel',
}

export const SHOWROOM_SOCIAL_IMAGE: SocialImageMeta = {
  url: `${SITE_URL}/3dpic.jpg`,
  type: 'image/jpeg',
  width: 1024,
  height: 572,
  alt: '3D Showroom QuixPOS Kasse',
}

const DEFAULT_TITLE = 'QuixPOS - Kassensystem für den Laden'
const DEFAULT_DESCRIPTION =
  'QuixPOS – KassenSichV-konformes Kassensystem (Web & Android) für Cloud oder On-Premises, mit Pure-Rust-Backend und optionaler tiefer KI-Integration (1.000× schneller bei Sub-Cent-Kosten).'

const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`
const SOFTWARE_ID = `${SITE_URL}/#software`

function organizationNode(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'Seb Green',
    url: `${SITE_URL}/`,
    email: 'quixpos@gmail.com',
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/quixpos-logo.png`,
      width: 800,
      height: 800,
    },
    sameAs: ['https://discord.gg/5ftjruDFJ', 'https://t.me/sebseb7'],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'quixpos@gmail.com',
        url: 'https://discord.gg/5ftjruDFJ',
        availableLanguage: ['de'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        name: 'Telegram (@sebseb7)',
        url: 'https://t.me/sebseb7',
        availableLanguage: ['de'],
      },
    ],
  }
}

function websiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: 'de-DE',
    publisher: { '@id': ORGANIZATION_ID },
  }
}

function softwareOffers(): Record<string, unknown>[] {
  return [
    {
      '@type': 'Offer',
      name: 'Geteilte Cloud-Instanz',
      price: '0',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/preise`,
      description:
        'Sofort startklar auf der geteilten Cloud-Infrastruktur zum Kennenlernen und für den schnellen Einstieg.',
    },
    {
      '@type': 'Offer',
      name: 'Eigene Cloud-Instanz',
      price: '9.90',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/preise`,
      description:
        'Eigene isolierte Cloud-Instanz mit fest reservierten Compute-Ressourcen und planbaren Updates. Jederzeit kündbar.',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: '9.90',
        priceCurrency: 'EUR',
        billingIncrement: 1,
        unitCode: 'MON',
      },
    },
    {
      '@type': 'Offer',
      name: 'On-Premise (Windows, Android oder Linux)',
      price: '99.00',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/PreOrder',
      availabilityStarts: '2027-06-01',
      url: `${SITE_URL}/preise`,
      description:
        'Optimiertes Pure-Rust-Backend für Windows, Android und Linux (x86 & ARM, z. B. Raspberry Pi oder AWS EC2). Bis Mitte 2027 kostenlos in der Beta; danach einmalig 99 € inkl. 1 Jahr Updates und persönlichem Support.',
    },
  ]
}

function softwareApplicationNode(): Record<string, unknown> {
  return {
    '@type': 'SoftwareApplication',
    '@id': SOFTWARE_ID,
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Point of Sale',
    operatingSystem: 'Android, Windows, Linux (x86_64, ARM64), Web (PWA)',
    inLanguage: 'de-DE',
    url: `${SITE_URL}/`,
    description: DEFAULT_DESCRIPTION,
    featureList: [
      'KassenSichV-konforme Fiskalisierung (USB-TSE, SD-TSE, CloudTSE)',
      'POS als Web-App (SPA/PWA) und native Android-App mit integriertem Artikelverwaltungs-Tab',
      'Optimiertes Pure-Rust-Backend ohne Laufzeit-Abhängigkeiten für Cloud & On-Premises (Windows, Android, Linux x86/ARM)',
      'Optionale tiefe KI-Integration im Backend: typische Aufgaben 1.000× schneller bei Kosten im Sub-Cent-Bereich',
      'Automatische Kassen-Kopplung im lokalen Netzwerk per Bonjour & PIN',
      'SumUp (Air, Lite, Solo) und O.P.I.-kompatible Kartenterminals',
    ],
    image: DEFAULT_SOCIAL_IMAGE.url,
    publisher: { '@id': ORGANIZATION_ID },
    offers: softwareOffers(),
  }
}

function breadcrumbNode(items: Array<{ name: string; url: string }>): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function normalizePath(url: string): string {
  const rawPath = url.split('?')[0].split('#')[0] || '/'
  return rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '')
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function getPageMeta(url: string): PageMeta {
  const cleanUrl = normalizePath(url)

  if (cleanUrl === '/') {
    const canonicalUrl = `${SITE_URL}/`
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [organizationNode(), websiteNode(), softwareApplicationNode()],
      },
    }
  }

  if (cleanUrl === '/preise' || cleanUrl === '/pricing') {
    const title = 'Preise – QuixPOS'
    const description =
      'QuixPOS Preise im Vergleich: Geteilte Cloud-Instanz (kostenlos), Eigene Cloud-Instanz (9,90 €/Monat) und On-Premise für Windows, Android & Linux (bis Mitte 2027 kostenlos, danach 99 € einmalig inkl. 1 Jahr Updates & Support).'
    const canonicalUrl = `${SITE_URL}/preise`
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          {
            '@type': 'WebPage',
            name: title,
            description,
            url: canonicalUrl,
            inLanguage: 'de-DE',
            isPartOf: { '@id': WEBSITE_ID },
            mainEntity: { '@id': SOFTWARE_ID },
          },
          softwareApplicationNode(),
          breadcrumbNode([
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Preise', url: canonicalUrl },
          ]),
        ],
      },
    }
  }

  if (cleanUrl === '/3d') {
    const title = '3D Demo – QuixPOS'
    const description =
      'QuixPOS 3D-Arbeitsplatz mit interaktiven Tablets für POS Demo, Artikelverwaltung und SumUp Virtual Solo.'
    const canonicalUrl = `${SITE_URL}/3d`
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: SHOWROOM_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          {
            '@type': 'WebApplication',
            name: 'QuixPOS 3D Showroom',
            applicationCategory: 'BusinessApplication',
            browserRequirements: 'WebGL',
            operatingSystem: 'Any',
            inLanguage: 'de-DE',
            url: canonicalUrl,
            description,
            image: SHOWROOM_SOCIAL_IMAGE.url,
            publisher: { '@id': ORGANIZATION_ID },
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'EUR',
              availability: 'https://schema.org/InStock',
              url: canonicalUrl,
            },
          },
          breadcrumbNode([
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: '3D Demo', url: canonicalUrl },
          ]),
        ],
      },
    }
  }

  if (cleanUrl === '/3d_rec') {
    return {
      title: '3D Recorder – QuixPOS',
      description:
        'QuixPOS 3D-Arbeitsplatz mit interaktiven Tablets für POS Demo, Artikelverwaltung und SumUp Virtual Solo.',
      canonicalUrl: `${SITE_URL}/3d_rec`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: SHOWROOM_SOCIAL_IMAGE,
    }
  }

  if (cleanUrl === '/bugs' || cleanUrl === '/bug') {
    const title = 'Bug melden – QuixPOS'
    const description =
      'Fehler in QuixPOS melden und den aktuellen Bearbeitungsstatus eigener Bug-Reports verfolgen.'
    const canonicalUrl = `${SITE_URL}/bugs`
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          {
            '@type': 'WebPage',
            name: title,
            description,
            url: canonicalUrl,
            inLanguage: 'de-DE',
            isPartOf: { '@id': WEBSITE_ID },
          },
          breadcrumbNode([
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Bug melden', url: canonicalUrl },
          ]),
        ],
      },
    }
  }

  if (cleanUrl === '/account') {
    return {
      title: 'Konto – QuixPOS',
      description: 'Verwalte dein QuixPOS-Konto und deine Cloud-Instanz.',
      canonicalUrl: `${SITE_URL}/account`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
    }
  }

  if (cleanUrl === '/oauth/authorize') {
    return {
      title: 'Anmelden – QuixPOS OAuth',
      description: 'Melde dich mit deinem QuixPOS-Profil auf deiner Instanz an.',
      canonicalUrl: `${SITE_URL}/oauth/authorize`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
    }
  }

  if (cleanUrl === '/privacypolicy') {
    const title = 'Datenschutzerklärung – QuixPOS'
    const description = 'Datenschutzerklärung für die QuixPOS-Website und kostenlose Test-Instanzen.'
    const canonicalUrl = `${SITE_URL}/privacypolicy`
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          {
            '@type': 'WebPage',
            name: title,
            description,
            url: canonicalUrl,
            inLanguage: 'de-DE',
            isPartOf: { '@id': WEBSITE_ID },
          },
          breadcrumbNode([
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Datenschutzerklärung', url: canonicalUrl },
          ]),
        ],
      },
    }
  }

  if (cleanUrl === '/terms') {
    const title = 'Nutzungsbedingungen – QuixPOS'
    const description = 'Nutzungsbedingungen für die kostenlosen QuixPOS-Test-Instanzen.'
    const canonicalUrl = `${SITE_URL}/terms`
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          {
            '@type': 'WebPage',
            name: title,
            description,
            url: canonicalUrl,
            inLanguage: 'de-DE',
            isPartOf: { '@id': WEBSITE_ID },
          },
          breadcrumbNode([
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Nutzungsbedingungen', url: canonicalUrl },
          ]),
        ],
      },
    }
  }

  if (cleanUrl === '/docs') {
    const title = 'Dokumentation – QuixPOS'
    const description =
      'Anleitungen, Einrichtung und Referenz für QuixPOS: Installation, JTL-Wawi-Anbindung, Kassieren, TSE, Drucker, SumUp und Tagesabschluss.'
    const canonicalUrl = `${SITE_URL}/docs`
    return {
      title,
      description,
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          {
            '@type': 'CollectionPage',
            name: title,
            description,
            url: canonicalUrl,
            inLanguage: 'de-DE',
            isPartOf: { '@id': WEBSITE_ID },
          },
          breadcrumbNode([
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Dokumentation', url: canonicalUrl },
          ]),
        ],
      },
    }
  }

  if (cleanUrl.startsWith('/docs/')) {
    const pageId = cleanUrl.slice('/docs/'.length).split('/')[0]
    const match = pageId && registeredDocLookup ? registeredDocLookup(pageId) : null
    if (match) {
      const title = `${match.title} – QuixPOS Dokumentation`
      const description = match.description || DEFAULT_DESCRIPTION
      const canonicalUrl = `${SITE_URL}/docs/${match.id}`
      return {
        title,
        description,
        canonicalUrl,
        robots: 'index, follow',
        ogType: 'article',
        image: DEFAULT_SOCIAL_IMAGE,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            organizationNode(),
            {
              '@type': 'TechArticle',
              headline: match.title,
              description,
              url: canonicalUrl,
              mainEntityOfPage: canonicalUrl,
              inLanguage: 'de-DE',
              articleSection: match.categoryTitle,
              image: DEFAULT_SOCIAL_IMAGE.url,
              author: { '@id': ORGANIZATION_ID },
              publisher: { '@id': ORGANIZATION_ID },
              isPartOf: { '@id': WEBSITE_ID },
            },
            breadcrumbNode([
              { name: 'Startseite', url: `${SITE_URL}/` },
              { name: 'Dokumentation', url: `${SITE_URL}/docs` },
              { name: match.title, url: canonicalUrl },
            ]),
          ],
        },
      }
    }

    return {
      title: 'Seite nicht gefunden – QuixPOS Dokumentation',
      description: 'Die angeforderte Dokumentationsseite konnte nicht gefunden werden.',
      canonicalUrl: `${SITE_URL}${cleanUrl}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
    }
  }

  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalUrl: `${SITE_URL}/`,
    robots: 'index, follow',
    ogType: 'website',
    image: DEFAULT_SOCIAL_IMAGE,
  }
}

export function buildHeadTags(meta: PageMeta): string {
  const { title, description, canonicalUrl, robots, ogType, image, jsonLd } = meta
  const tags: string[] = [
    `<meta name="robots" content="${escapeHtmlAttr(robots)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="de_DE" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(image.url)}" />`,
    `<meta property="og:image:type" content="${escapeHtmlAttr(image.type)}" />`,
    `<meta property="og:image:width" content="${image.width}" />`,
    `<meta property="og:image:height" content="${image.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(image.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(image.url)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(image.alt)}" />`,
  ]

  if (jsonLd) {
    tags.push(`<script type="application/ld+json">${serializeJsonLd(jsonLd)}</script>`)
  }

  return tags.join('\n    ')
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applyClientMeta(url: string): void {
  if (typeof document === 'undefined') return
  const meta = getPageMeta(url)

  document.title = meta.title
  upsertMeta('name', 'description', meta.description)
  upsertMeta('name', 'robots', meta.robots)
  upsertCanonical(meta.canonicalUrl)

  upsertMeta('property', 'og:type', meta.ogType)
  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:locale', 'de_DE')
  upsertMeta('property', 'og:url', meta.canonicalUrl)
  upsertMeta('property', 'og:title', meta.title)
  upsertMeta('property', 'og:description', meta.description)
  upsertMeta('property', 'og:image', meta.image.url)
  upsertMeta('property', 'og:image:type', meta.image.type)
  upsertMeta('property', 'og:image:width', String(meta.image.width))
  upsertMeta('property', 'og:image:height', String(meta.image.height))
  upsertMeta('property', 'og:image:alt', meta.image.alt)

  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', meta.title)
  upsertMeta('name', 'twitter:description', meta.description)
  upsertMeta('name', 'twitter:image', meta.image.url)
  upsertMeta('name', 'twitter:image:alt', meta.image.alt)

  const existingLd = document.head.querySelector('script[type="application/ld+json"]')
  if (meta.jsonLd) {
    const script = existingLd ?? document.createElement('script')
    script.setAttribute('type', 'application/ld+json')
    script.textContent = JSON.stringify(meta.jsonLd)
    if (!existingLd) {
      document.head.appendChild(script)
    }
  } else if (existingLd) {
    existingLd.remove()
  }
}
