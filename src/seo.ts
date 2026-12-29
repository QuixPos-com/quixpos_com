import {
  HERO_VIDEOS,
  extractVideoSlugFromPath,
  findHeroVideoIndexBySlug,
  type HeroVideo,
} from './videos'

export const SITE_URL = 'https://quixpos.com'
export const SITE_NAME = 'QuixPOS'
export const SITE_DOMAIN = 'quixpos.com'
export const SITE_AUTHOR = 'QuixPOS (Seb Green)'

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

export interface GeneratedDocScreenshot {
  url: string
  caption: string
  width: number
  height: number
}

export interface GeneratedHowToStep {
  name: string
  anchor: string
  text: string
}

export interface GeneratedFaqItem {
  question: string
  answer: string
}

export interface GeneratedCollectionItem {
  id: string
  title: string
  description: string
  url: string
}

export interface GeneratedDocSeoRecord {
  id: string
  kind: 'hub' | 'collection' | 'article'
  canonicalPath: string
  title: string
  seoTitle: string
  seoDescription: string
  socialDescription: string
  abstract: string
  categoryId: string
  categoryTitle: string
  appliesTo: string[]
  tags: string[]
  h2Headings: string[]
  wordCount: number
  readingMinutes: number
  datePublished: string
  dateModified: string
  ogImage: string
  ogImageAlt: string
  screenshots: GeneratedDocScreenshot[]
  relatedIds: string[]
  prevId: string | null
  nextId: string | null
  howToSteps: GeneratedHowToStep[]
  faqItems: GeneratedFaqItem[]
  collectionItems: GeneratedCollectionItem[]
}

let DOCS_SEO_PAGES: Record<string, GeneratedDocSeoRecord> = {}

export function registerDocsSeoManifest(pages: Record<string, GeneratedDocSeoRecord>): void {
  DOCS_SEO_PAGES = pages
}

export interface SocialImageMeta {
  url: string
  type: string
  width: number
  height: number
  alt: string
}

export interface ArticleMeta {
  publishedTime?: string
  modifiedTime?: string
  section?: string
  author?: string
  tags?: string[]
}

export interface TwitterLabelPair {
  label: string
  data: string
}

export interface VideoMeta {
  url: string
  secureUrl: string
  type: string
  width: number
  height: number
  durationSeconds?: number
}

export interface PageMeta {
  title: string
  description: string
  socialDescription?: string
  canonicalUrl: string
  robots: string
  author?: string
  keywords?: string[]
  ogType: 'website' | 'article' | 'video.other'
  image: SocialImageMeta
  video?: VideoMeta
  article?: ArticleMeta
  twitterLabels?: TwitterLabelPair[]
  prevUrl?: string
  nextUrl?: string
  hreflangDe?: boolean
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
const INDEXABLE_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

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
    sameAs: ['https://t.me/sebseb7'],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'quixpos@gmail.com',
        url: `${SITE_URL}/bugs`,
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
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/docs?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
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

function buildDocPageMeta(doc: GeneratedDocSeoRecord): PageMeta {
  const canonicalUrl = `${SITE_URL}${doc.canonicalPath}`
  const socialImage: SocialImageMeta = {
    url: `${SITE_URL}${doc.ogImage}?v=3`,
    type: 'image/jpeg',
    width: 1200,
    height: 630,
    alt: doc.ogImageAlt,
  }

  const prevRec = doc.prevId ? DOCS_SEO_PAGES[doc.prevId] : null
  const nextRec = doc.nextId ? DOCS_SEO_PAGES[doc.nextId] : null
  const prevUrl = prevRec ? `${SITE_URL}${prevRec.canonicalPath}` : undefined
  const nextUrl = nextRec ? `${SITE_URL}${nextRec.canonicalPath}` : undefined

  const primaryImageObject: Record<string, unknown> = {
    '@type': 'ImageObject',
    url: socialImage.url,
    contentUrl: socialImage.url,
    encodingFormat: socialImage.type,
    width: socialImage.width,
    height: socialImage.height,
    caption: socialImage.alt,
    representativeOfPage: true,
  }

  const screenshotImageObjects: Record<string, unknown>[] = doc.screenshots.map((shot) => ({
    '@type': 'ImageObject',
    url: `${SITE_URL}${shot.url}`,
    contentUrl: `${SITE_URL}${shot.url}`,
    encodingFormat: shot.url.endsWith('.avif') ? 'image/avif' : 'image/png',
    width: shot.width,
    height: shot.height,
    caption: shot.caption,
  }))

  const allImages = [primaryImageObject, ...screenshotImageObjects]

  // ── Hub (/docs) & Area Overviews (CollectionPage + ItemList) ──
  if (doc.kind === 'hub' || doc.kind === 'collection') {
    const crumbs =
      doc.kind === 'hub'
        ? [
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Dokumentation', url: `${SITE_URL}/docs` },
          ]
        : [
            { name: 'Startseite', url: `${SITE_URL}/` },
            { name: 'Dokumentation', url: `${SITE_URL}/docs` },
            { name: doc.title, url: canonicalUrl },
          ]

    const itemListNode = {
      '@type': 'ItemList',
      '@id': `${canonicalUrl}#itemlist`,
      name: doc.kind === 'hub' ? 'Themenbereiche der QuixPOS Wissensdatenbank' : `Themen in ${doc.title}`,
      numberOfItems: doc.collectionItems.length,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: doc.collectionItems.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.title,
        description: item.description,
        url: `${SITE_URL}${item.url}`,
      })),
    }

    const collectionNode: Record<string, unknown> = {
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#webpage`,
      name: doc.seoTitle,
      headline: doc.title,
      description: doc.seoDescription,
      abstract: doc.abstract,
      url: canonicalUrl,
      inLanguage: 'de-DE',
      datePublished: doc.datePublished,
      dateModified: doc.dateModified,
      keywords: doc.tags.join(', '),
      image: primaryImageObject,
      primaryImageOfPage: primaryImageObject,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': SOFTWARE_ID },
      publisher: { '@id': ORGANIZATION_ID },
      mainEntity: { '@id': `${canonicalUrl}#itemlist` },
    }

    return {
      title: doc.seoTitle,
      description: doc.seoDescription,
      socialDescription: doc.socialDescription,
      canonicalUrl,
      robots: INDEXABLE_ROBOTS,
      author: SITE_AUTHOR,
      keywords: doc.tags,
      ogType: 'website',
      image: socialImage,
      twitterLabels:
        doc.kind === 'hub'
          ? [
              { label: 'Umfang', data: '11 Bereiche · 86 Themen' },
              { label: 'Sprache', data: 'Deutsch (de-DE)' },
            ]
          : [
              { label: 'Bereich', data: doc.categoryTitle },
              { label: 'Themen', data: `${doc.collectionItems.length} Anleitungen` },
            ],
      prevUrl,
      nextUrl,
      hreflangDe: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          websiteNode(),
          softwareApplicationNode(),
          collectionNode,
          itemListNode,
          breadcrumbNode(crumbs),
        ],
      },
    }
  }

  // ── Detail Documentation Page (TechArticle + optional HowTo / FAQPage + 4-level Breadcrumb) ──
  const categoryUrl = `${SITE_URL}/docs/${doc.categoryId}`
  const crumbs = [
    { name: 'Startseite', url: `${SITE_URL}/` },
    { name: 'Dokumentation', url: `${SITE_URL}/docs` },
    { name: doc.categoryTitle, url: categoryUrl },
    { name: doc.title, url: canonicalUrl },
  ]

  const relatedLinks = doc.relatedIds
    .map((rid) => DOCS_SEO_PAGES[rid])
    .filter((r): r is GeneratedDocSeoRecord => Boolean(r))
    .map((r) => `${SITE_URL}${r.canonicalPath}`)

  const webPageNode: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: doc.seoTitle,
    description: doc.seoDescription,
    inLanguage: 'de-DE',
    isPartOf: { '@id': WEBSITE_ID },
    primaryImageOfPage: primaryImageObject,
    datePublished: doc.datePublished,
    dateModified: doc.dateModified,
    breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
  }

  const techArticleNode: Record<string, unknown> = {
    '@type': 'TechArticle',
    '@id': `${canonicalUrl}#article`,
    headline: doc.title,
    name: doc.seoTitle,
    description: doc.seoDescription,
    abstract: doc.abstract,
    url: canonicalUrl,
    mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
    inLanguage: 'de-DE',
    articleSection: doc.categoryTitle,
    proficiencyLevel:
      doc.id.includes('msiexec') || doc.id.includes('cli') || doc.id.includes('env')
        ? 'Expert'
        : 'Beginner',
    keywords: doc.tags.join(', '),
    wordCount: doc.wordCount,
    timeRequired: `PT${doc.readingMinutes}M`,
    datePublished: doc.datePublished,
    dateModified: doc.dateModified,
    image: allImages.length === 1 ? primaryImageObject : allImages,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': SOFTWARE_ID },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.docs-article h1', '.docs-article .callout-note .callout-body'],
    },
  }

  if (doc.appliesTo.length > 0) {
    techArticleNode.dependencies = doc.appliesTo.join(', ')
  }
  if (relatedLinks.length > 0) {
    techArticleNode.relatedLink = relatedLinks
  }

  const graph: Record<string, unknown>[] = [
    organizationNode(),
    websiteNode(),
    softwareApplicationNode(),
    webPageNode,
    techArticleNode,
    {
      ...breadcrumbNode(crumbs),
      '@id': `${canonicalUrl}#breadcrumb`,
    },
  ]

  // Add HowTo structured data for step-by-step procedural guides
  if (doc.howToSteps.length >= 2) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${canonicalUrl}#howto`,
      name: doc.title,
      description: doc.seoDescription,
      inLanguage: 'de-DE',
      totalTime: `PT${Math.max(5, doc.readingMinutes * 2)}M`,
      image: primaryImageObject,
      step: doc.howToSteps.map((step, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: step.name,
        text: step.text,
        url: `${canonicalUrl}#${step.anchor}`,
      })),
    })
  }

  // Add FAQPage structured data for troubleshooting / FAQ pages (verbatim visible table rows)
  if (doc.faqItems.length >= 2) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      inLanguage: 'de-DE',
      mainEntity: doc.faqItems.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    })
  }

  return {
    title: doc.seoTitle,
    description: doc.seoDescription,
    socialDescription: doc.socialDescription,
    canonicalUrl,
    robots: INDEXABLE_ROBOTS,
    author: SITE_AUTHOR,
    keywords: doc.tags,
    ogType: 'article',
    image: socialImage,
    article: {
      publishedTime: `${doc.datePublished}T00:00:00+01:00`,
      modifiedTime: `${doc.dateModified}T00:00:00+01:00`,
      section: doc.categoryTitle,
      author: `${SITE_URL}/`,
      tags: doc.tags,
    },
    twitterLabels: [
      { label: 'Bereich', data: doc.categoryTitle },
      { label: 'Lesezeit', data: `ca. ${doc.readingMinutes} Min.` },
    ],
    prevUrl,
    nextUrl,
    hreflangDe: true,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': graph,
    },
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

function buildVideoPageMeta(video: HeroVideo, index: number): PageMeta {
  const canonicalUrl = `${SITE_URL}${video.route}`
  const ogImageUrl = `${SITE_URL}${video.ogImage}`
  const posterUrl = `${SITE_URL}${video.poster}`
  const socialImage: SocialImageMeta = {
    url: ogImageUrl,
    type: 'image/jpeg',
    width: 1200,
    height: 630,
    alt: video.ogImageAlt,
  }

  const videoUrl = video.embed ? video.embedUrl || video.src : `${SITE_URL}${video.src}`
  const videoMeta: VideoMeta = {
    url: videoUrl,
    secureUrl: videoUrl,
    type: video.embed ? 'text/html' : 'video/mp4',
    width: video.embed ? 1280 : video.width,
    height: video.embed ? 720 : video.height,
    durationSeconds: video.durationSeconds,
  }

  const prevUrl = index > 0 ? `${SITE_URL}${HERO_VIDEOS[index - 1].route}` : undefined
  const nextUrl =
    index < HERO_VIDEOS.length - 1 ? `${SITE_URL}${HERO_VIDEOS[index + 1].route}` : undefined

  const primaryImageObject: Record<string, unknown> = {
    '@type': 'ImageObject',
    url: ogImageUrl,
    contentUrl: ogImageUrl,
    encodingFormat: 'image/jpeg',
    width: 1200,
    height: 630,
    caption: video.ogImageAlt,
    representativeOfPage: true,
  }

  const videoObject: Record<string, unknown> = {
    '@type': 'VideoObject',
    '@id': `${canonicalUrl}#video`,
    name: video.heading,
    description: video.description,
    thumbnailUrl: [ogImageUrl, posterUrl],
    uploadDate: video.uploadDate,
    duration: video.durationIso,
    inLanguage: 'de-DE',
    url: canonicalUrl,
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': SOFTWARE_ID },
  }

  if (video.embed) {
    videoObject.embedUrl = video.embedUrl || video.src
    if (video.watchUrl) {
      videoObject.sameAs = video.watchUrl
    }
  } else {
    videoObject.contentUrl = `${SITE_URL}${video.src}`
    videoObject.encodingFormat = 'video/mp4'
    videoObject.width = video.width
    videoObject.height = video.height
  }

  if (video.chapters && video.chapters.length > 0) {
    videoObject.hasPart = video.chapters.map((chapter) => ({
      '@type': 'Clip',
      name: chapter.name,
      startOffset: chapter.startOffset,
      endOffset: chapter.endOffset,
      url: `${canonicalUrl}?t=${chapter.startOffset}`,
    }))
  }

  return {
    title: video.seoTitle,
    description: video.description,
    canonicalUrl,
    robots: INDEXABLE_ROBOTS,
    author: SITE_AUTHOR,
    keywords: [...video.keywords],
    ogType: 'video.other',
    image: socialImage,
    video: videoMeta,
    twitterLabels: [
      { label: 'Dauer', data: video.duration },
      { label: 'Video', data: `${index + 1} von ${HERO_VIDEOS.length}` },
    ],
    prevUrl,
    nextUrl,
    hreflangDe: true,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        organizationNode(),
        websiteNode(),
        softwareApplicationNode(),
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: video.seoTitle,
          description: video.description,
          inLanguage: 'de-DE',
          isPartOf: { '@id': WEBSITE_ID },
          primaryImageOfPage: primaryImageObject,
          mainEntity: { '@id': `${canonicalUrl}#video` },
        },
        videoObject,
        breadcrumbNode([
          { name: 'Startseite', url: `${SITE_URL}/` },
          { name: video.heading, url: canonicalUrl },
        ]),
      ],
    },
  }
}

export function getPageMeta(url: string): PageMeta {
  const cleanUrl = normalizePath(url)

  const videoSlug = extractVideoSlugFromPath(cleanUrl)
  if (videoSlug) {
    const idx = findHeroVideoIndexBySlug(videoSlug)
    if (idx >= 0) {
      return buildVideoPageMeta(HERO_VIDEOS[idx], idx)
    }
    return {
      title: 'Video nicht gefunden – QuixPOS',
      description: 'Das angeforderte Video konnte nicht gefunden werden.',
      canonicalUrl: `${SITE_URL}${cleanUrl}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
    }
  }

  if (cleanUrl === '/') {
    const canonicalUrl = `${SITE_URL}/`
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      canonicalUrl,
      robots: INDEXABLE_ROBOTS,
      author: SITE_AUTHOR,
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      hreflangDe: true,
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
      robots: INDEXABLE_ROBOTS,
      author: SITE_AUTHOR,
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      hreflangDe: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          websiteNode(),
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
      robots: INDEXABLE_ROBOTS,
      author: SITE_AUTHOR,
      ogType: 'website',
      image: SHOWROOM_SOCIAL_IMAGE,
      hreflangDe: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          websiteNode(),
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
      robots: INDEXABLE_ROBOTS,
      author: SITE_AUTHOR,
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      hreflangDe: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          websiteNode(),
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
      robots: INDEXABLE_ROBOTS,
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      hreflangDe: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          websiteNode(),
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
      robots: INDEXABLE_ROBOTS,
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      hreflangDe: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          organizationNode(),
          websiteNode(),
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
    const hub = DOCS_SEO_PAGES['uebersicht']
    if (hub) {
      return buildDocPageMeta(hub)
    }
    const title = 'Dokumentation – QuixPOS'
    const description =
      'Komplette deutsche QuixPOS Wissensdatenbank: Android-Kasse, Drucker, TSE, SumUp, Windows-Server (quixPosServer), QuixPOS Mgmt, KI-Assistent und Fehlerbehebung.'
    const canonicalUrl = `${SITE_URL}/docs`
    return {
      title,
      description,
      canonicalUrl,
      robots: INDEXABLE_ROBOTS,
      author: SITE_AUTHOR,
      ogType: 'website',
      image: DEFAULT_SOCIAL_IMAGE,
      hreflangDe: true,
    }
  }

  if (cleanUrl.startsWith('/docs/')) {
    const pageId = cleanUrl.slice('/docs/'.length).split('/')[0]
    const seoRecord = pageId ? DOCS_SEO_PAGES[pageId] : undefined
    if (seoRecord) {
      return buildDocPageMeta(seoRecord)
    }

    // Fallback to runtime lookup if a page exists outside generated SEO manifest
    const match = pageId && registeredDocLookup ? registeredDocLookup(pageId) : null
    if (match) {
      const title = `${match.title} – QuixPOS Dokumentation`
      const description = match.description || DEFAULT_DESCRIPTION
      const canonicalUrl = `${SITE_URL}/docs/${match.id}`
      return {
        title,
        description,
        canonicalUrl,
        robots: INDEXABLE_ROBOTS,
        author: SITE_AUTHOR,
        ogType: 'article',
        image: DEFAULT_SOCIAL_IMAGE,
        hreflangDe: true,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            organizationNode(),
            websiteNode(),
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
              about: { '@id': SOFTWARE_ID },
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
    robots: INDEXABLE_ROBOTS,
    author: SITE_AUTHOR,
    ogType: 'website',
    image: DEFAULT_SOCIAL_IMAGE,
    hreflangDe: true,
  }
}

export function buildHeadTags(meta: PageMeta): string {
  const {
    title,
    description,
    socialDescription,
    canonicalUrl,
    robots,
    author,
    keywords,
    ogType,
    image,
    video,
    article,
    twitterLabels,
    prevUrl,
    nextUrl,
    hreflangDe,
    jsonLd,
  } = meta

  const socDesc = socialDescription || description

  const tags: string[] = [
    `<meta name="robots" content="${escapeHtmlAttr(robots)}" />`,
    `<meta name="googlebot" content="${escapeHtmlAttr(robots)}" />`,
  ]

  if (author) {
    tags.push(`<meta name="author" content="${escapeHtmlAttr(author)}" />`)
  }
  if (keywords && keywords.length > 0) {
    tags.push(`<meta name="keywords" content="${escapeHtmlAttr(keywords.join(', '))}" />`)
  }

  tags.push(`<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`)

  if (hreflangDe) {
    tags.push(`<link rel="alternate" hreflang="de" href="${escapeHtmlAttr(canonicalUrl)}" />`)
    tags.push(`<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(canonicalUrl)}" />`)
  }
  if (prevUrl) {
    tags.push(`<link rel="prev" href="${escapeHtmlAttr(prevUrl)}" />`)
  }
  if (nextUrl) {
    tags.push(`<link rel="next" href="${escapeHtmlAttr(nextUrl)}" />`)
  }

  // Open Graph (og:*)
  tags.push(
    `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="de_DE" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(socDesc)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(image.url)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtmlAttr(image.url)}" />`,
    `<meta property="og:image:type" content="${escapeHtmlAttr(image.type)}" />`,
    `<meta property="og:image:width" content="${image.width}" />`,
    `<meta property="og:image:height" content="${image.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(image.alt)}" />`,
  )

  // Open Graph Video tags (og:video*)
  if (video) {
    tags.push(
      `<meta property="og:video" content="${escapeHtmlAttr(video.url)}" />`,
      `<meta property="og:video:url" content="${escapeHtmlAttr(video.url)}" />`,
      `<meta property="og:video:secure_url" content="${escapeHtmlAttr(video.secureUrl)}" />`,
      `<meta property="og:video:type" content="${escapeHtmlAttr(video.type)}" />`,
      `<meta property="og:video:width" content="${video.width}" />`,
      `<meta property="og:video:height" content="${video.height}" />`,
    )
    if (video.durationSeconds !== undefined) {
      tags.push(`<meta property="video:duration" content="${video.durationSeconds}" />`)
    }
  }

  // Open Graph Article namespace (article:*)
  if (ogType === 'article' && article) {
    if (article.publishedTime) {
      tags.push(`<meta property="article:published_time" content="${escapeHtmlAttr(article.publishedTime)}" />`)
    }
    if (article.modifiedTime) {
      tags.push(`<meta property="article:modified_time" content="${escapeHtmlAttr(article.modifiedTime)}" />`)
    }
    if (article.author) {
      tags.push(`<meta property="article:author" content="${escapeHtmlAttr(article.author)}" />`)
    }
    if (article.section) {
      tags.push(`<meta property="article:section" content="${escapeHtmlAttr(article.section)}" />`)
    }
    if (article.tags && article.tags.length > 0) {
      for (const tag of article.tags) {
        tags.push(`<meta property="article:tag" content="${escapeHtmlAttr(tag)}" />`)
      }
    }
  }

  // Twitter / X Card tags (twitter:*)
  tags.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:domain" content="${escapeHtmlAttr(SITE_DOMAIN)}" />`,
    `<meta name="twitter:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(socDesc)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(image.url)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(image.alt)}" />`,
  )

  if (twitterLabels && twitterLabels.length > 0) {
    twitterLabels.slice(0, 2).forEach((pair, idx) => {
      const n = idx + 1
      tags.push(`<meta name="twitter:label${n}" content="${escapeHtmlAttr(pair.label)}" />`)
      tags.push(`<meta name="twitter:data${n}" content="${escapeHtmlAttr(pair.data)}" />`)
    })
  }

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

function removeMeta(attr: 'name' | 'property', key: string): void {
  document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((el) => el.remove())
}

function upsertLink(rel: string, href: string, extraAttr?: [string, string]): void {
  const selector = extraAttr
    ? `link[rel="${rel}"][${extraAttr[0]}="${extraAttr[1]}"]`
    : `link[rel="${rel}"]`
  let el = document.head.querySelector<HTMLLinkElement>(selector)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (extraAttr) el.setAttribute(extraAttr[0], extraAttr[1])
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function removeLink(rel: string, extraAttr?: [string, string]): void {
  const selector = extraAttr
    ? `link[rel="${rel}"][${extraAttr[0]}="${extraAttr[1]}"]`
    : `link[rel="${rel}"]`
  document.head.querySelectorAll(selector).forEach((el) => el.remove())
}

export function applyClientMeta(url: string): void {
  if (typeof document === 'undefined') return
  const meta = getPageMeta(url)
  const socDesc = meta.socialDescription || meta.description

  document.title = meta.title
  upsertMeta('name', 'description', meta.description)
  upsertMeta('name', 'robots', meta.robots)
  upsertMeta('name', 'googlebot', meta.robots)

  if (meta.author) upsertMeta('name', 'author', meta.author)
  else removeMeta('name', 'author')

  if (meta.keywords && meta.keywords.length > 0) {
    upsertMeta('name', 'keywords', meta.keywords.join(', '))
  } else {
    removeMeta('name', 'keywords')
  }

  upsertLink('canonical', meta.canonicalUrl)

  if (meta.hreflangDe) {
    upsertLink('alternate', meta.canonicalUrl, ['hreflang', 'de'])
    upsertLink('alternate', meta.canonicalUrl, ['hreflang', 'x-default'])
  } else {
    removeLink('alternate', ['hreflang', 'de'])
    removeLink('alternate', ['hreflang', 'x-default'])
  }

  if (meta.prevUrl) upsertLink('prev', meta.prevUrl)
  else removeLink('prev')

  if (meta.nextUrl) upsertLink('next', meta.nextUrl)
  else removeLink('next')

  // Open Graph
  upsertMeta('property', 'og:type', meta.ogType)
  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:locale', 'de_DE')
  upsertMeta('property', 'og:url', meta.canonicalUrl)
  upsertMeta('property', 'og:title', meta.title)
  upsertMeta('property', 'og:description', socDesc)
  upsertMeta('property', 'og:image', meta.image.url)
  upsertMeta('property', 'og:image:secure_url', meta.image.url)
  upsertMeta('property', 'og:image:type', meta.image.type)
  upsertMeta('property', 'og:image:width', String(meta.image.width))
  upsertMeta('property', 'og:image:height', String(meta.image.height))
  upsertMeta('property', 'og:image:alt', meta.image.alt)

  // Open Graph Video tags
  removeMeta('property', 'og:video')
  removeMeta('property', 'og:video:url')
  removeMeta('property', 'og:video:secure_url')
  removeMeta('property', 'og:video:type')
  removeMeta('property', 'og:video:width')
  removeMeta('property', 'og:video:height')
  removeMeta('property', 'video:duration')

  if (meta.video) {
    upsertMeta('property', 'og:video', meta.video.url)
    upsertMeta('property', 'og:video:url', meta.video.url)
    upsertMeta('property', 'og:video:secure_url', meta.video.secureUrl)
    upsertMeta('property', 'og:video:type', meta.video.type)
    upsertMeta('property', 'og:video:width', String(meta.video.width))
    upsertMeta('property', 'og:video:height', String(meta.video.height))
    if (meta.video.durationSeconds !== undefined) {
      upsertMeta('property', 'video:duration', String(meta.video.durationSeconds))
    }
  }

  // Open Graph Article namespace
  removeMeta('property', 'article:published_time')
  removeMeta('property', 'article:modified_time')
  removeMeta('property', 'article:author')
  removeMeta('property', 'article:section')
  removeMeta('property', 'article:tag')

  if (meta.ogType === 'article' && meta.article) {
    if (meta.article.publishedTime) {
      upsertMeta('property', 'article:published_time', meta.article.publishedTime)
    }
    if (meta.article.modifiedTime) {
      upsertMeta('property', 'article:modified_time', meta.article.modifiedTime)
    }
    if (meta.article.author) {
      upsertMeta('property', 'article:author', meta.article.author)
    }
    if (meta.article.section) {
      upsertMeta('property', 'article:section', meta.article.section)
    }
    if (meta.article.tags) {
      for (const tag of meta.article.tags) {
        const el = document.createElement('meta')
        el.setAttribute('property', 'article:tag')
        el.setAttribute('content', tag)
        document.head.appendChild(el)
      }
    }
  }

  // Twitter / X Card
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:domain', SITE_DOMAIN)
  upsertMeta('name', 'twitter:url', meta.canonicalUrl)
  upsertMeta('name', 'twitter:title', meta.title)
  upsertMeta('name', 'twitter:description', socDesc)
  upsertMeta('name', 'twitter:image', meta.image.url)
  upsertMeta('name', 'twitter:image:alt', meta.image.alt)

  removeMeta('name', 'twitter:label1')
  removeMeta('name', 'twitter:data1')
  removeMeta('name', 'twitter:label2')
  removeMeta('name', 'twitter:data2')
  if (meta.twitterLabels && meta.twitterLabels.length > 0) {
    meta.twitterLabels.slice(0, 2).forEach((pair, idx) => {
      const n = idx + 1
      upsertMeta('name', `twitter:label${n}`, pair.label)
      upsertMeta('name', `twitter:data${n}`, pair.data)
    })
  }

  // JSON-LD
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
