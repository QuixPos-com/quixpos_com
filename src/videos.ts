export interface VideoChapter {
  name: string
  startOffset: number
  endOffset: number
}

export interface HeroVideo {
  slug: string
  route: string
  src: string
  embed?: boolean
  embedUrl?: string
  watchUrl?: string
  title: string
  heading: string
  seoTitle: string
  description: string
  duration: string
  durationSeconds: number
  durationIso: string
  uploadDate: string
  alt: string
  width: number
  height: number
  poster: string
  ogImage: string
  ogImageAlt: string
  chaptersVtt?: string
  chapters?: readonly VideoChapter[]
  keywords: readonly string[]
}

export const HERO_VIDEOS: readonly HeroVideo[] = [
  {
    slug: 'installation',
    route: '/video/installation',
    src: '/infographics/clip01-installation.mp4',
    title: 'Installation',
    heading: 'QuixPOS Server-Installation',
    seoTitle: 'QuixPOS Server-Installation (Video) – QuixPOS',
    description:
      'Schritt-für-Schritt-Video zur Installation und Konfiguration des QuixPOS On-Premises-Servers unter Windows (SQLite, Windows-Dienst, Tray-Monitor & Firewall).',
    duration: '1:19',
    durationSeconds: 79,
    durationIso: 'PT1M19S',
    uploadDate: '2026-12-23T16:45:00+01:00',
    alt: 'Video: QuixPOS Server-Installation',
    width: 1920,
    height: 1080,
    poster: '/video/posters/installation.jpg',
    ogImage: '/video/og/installation.jpg?v=2',
    ogImageAlt: 'Vorschaubild: QuixPOS Server-Installation (Video, 1:19)',
    keywords: ['QuixPOS', 'Installation', 'Windows Server', 'MSI', 'On-Premises', 'Video'],
  },
  {
    slug: 'pairing-tse',
    route: '/video/pairing-tse',
    src: '/infographics/clip02-pairing-tse.mp4',
    title: 'Pairing & TSE',
    heading: 'Kassen-Pairing & TSE einrichten',
    seoTitle: 'Kassen-Pairing & TSE einrichten (Video) – QuixPOS',
    description:
      'Video-Anleitung: Android-Kasse per Bonjour und PIN mit dem QuixPOS-Server koppeln und eine KassenSichV-konforme Cloud- oder Drucker-TSE einrichten.',
    duration: '1:54',
    durationSeconds: 114,
    durationIso: 'PT1M54S',
    uploadDate: '2026-12-23T16:45:00+01:00',
    alt: 'Video: QuixPOS Kassen-Pairing & TSE einrichten',
    width: 1920,
    height: 1080,
    poster: '/video/posters/pairing-tse.jpg',
    ogImage: '/video/og/pairing-tse.jpg?v=2',
    ogImageAlt: 'Vorschaubild: QuixPOS Kassen-Pairing & TSE einrichten (Video, 1:54)',
    keywords: ['QuixPOS', 'Kassen-Pairing', 'PIN', 'Bonjour', 'TSE', 'KassenSichV', 'Video'],
  },
  {
    slug: 'ki-verkauf',
    route: '/video/ki-verkauf',
    src: '/infographics/clip03-ai-assistant-sale.mp4',
    title: 'KI & Verkauf',
    heading: 'KI-Assistent & Verkauf am POS',
    seoTitle: 'KI-Assistent & Verkauf am POS (Video) – QuixPOS',
    description:
      'Video-Demo: Mit dem QuixPOS KI-Assistenten Kategorien, Artikel, Barcodes, Produktfotos und Pfand automatisch anlegen und direkt an der Kasse verkaufen.',
    duration: '1:46',
    durationSeconds: 106,
    durationIso: 'PT1M46S',
    uploadDate: '2026-12-23T16:45:00+01:00',
    alt: 'Video: QuixPOS KI-Assistent & Verkauf',
    width: 1920,
    height: 1080,
    poster: '/video/posters/ki-verkauf.jpg',
    ogImage: '/video/og/ki-verkauf.jpg?v=2',
    ogImageAlt: 'Vorschaubild: QuixPOS KI-Assistent & Verkauf (Video, 1:46)',
    keywords: ['QuixPOS', 'KI-Assistent', 'Artikelverwaltung', 'Barcode', 'Pfand', 'Verkauf', 'Video'],
  },
  {
    slug: 'telegram',
    route: '/video/telegram',
    src: 'https://www.youtube.com/embed/_Ut-nn5AgjE?si=JRLyoB8GDlJJO9K1&autoplay=1',
    embed: true,
    embedUrl: 'https://www.youtube.com/embed/_Ut-nn5AgjE',
    watchUrl: 'https://www.youtube.com/watch?v=_Ut-nn5AgjE',
    title: 'Telegram',
    heading: 'Telegram-Bot & KI-Assistent',
    seoTitle: 'Telegram-Bot & KI-Assistent (Video) – QuixPOS',
    description:
      'Video-Demo: QuixPOS Android-App mit integriertem Server installieren, eigenen Telegram-Bot einrichten, Artikel mit Foto und Pfand per Chat anlegen und direkt kassieren.',
    duration: '2:49',
    durationSeconds: 169,
    durationIso: 'PT2M49S',
    uploadDate: '2026-12-28T18:00:00+01:00',
    alt: 'Video: QuixPOS Telegram-Bot & KI-Assistent',
    width: 560,
    height: 315,
    poster: '/video/posters/telegram.jpg',
    ogImage: '/video/og/telegram.jpg?v=2',
    ogImageAlt: 'Vorschaubild: QuixPOS Telegram-Bot & KI-Assistent (Video, 2:49)',
    chapters: [
      { name: 'Download & Installation', startOffset: 0, endOffset: 22 },
      { name: 'Interner Server & Demo-TSE', startOffset: 22, endOffset: 35 },
      { name: 'Telegram-Bot erstellen (@BotFather)', startOffset: 35, endOffset: 52 },
      { name: 'Telegram-Bot in QuixPOS verbinden', startOffset: 52, endOffset: 91 },
      { name: 'KI- & Bildsuche-API einrichten', startOffset: 91, endOffset: 105 },
      { name: 'KI-Assistent im Telegram-Chat', startOffset: 105, endOffset: 125 },
      { name: 'Coca-Cola, Pfand & Bilder per KI anlegen', startOffset: 125, endOffset: 149 },
      { name: 'Barverkauf am POS & KI-Kosten', startOffset: 149, endOffset: 169 },
    ],
    keywords: ['QuixPOS', 'Telegram', 'Telegram-Bot', 'KI-Assistent', 'Android POS', 'Video'],
  },
  {
    slug: 'freihand',
    route: '/video/freihand',
    src: '/infographics/clip05-freihand.mp4',
    title: 'Freihand',
    heading: 'Freihand per Sprachnachricht',
    seoTitle: 'Freihand per Sprachnachricht (Video) – QuixPOS',
    description:
      'Video-Demo: Artikelpflege freihand per Telegram-Sprachnachricht – der QuixPOS KI-Assistent transkribiert den Auftrag, bearbeitet Produktfoto (1024×1024) und Preis und aktualisiert Backoffice und POS-Kasse in 20 Sekunden live für 2,8 Cent.',
    duration: '0:58',
    durationSeconds: 58,
    durationIso: 'PT58S',
    uploadDate: '2026-12-30T14:27:00+01:00',
    alt: 'Video: QuixPOS Freihand per Sprachnachricht',
    width: 2560,
    height: 1440,
    poster: '/video/posters/freihand.jpg',
    ogImage: '/video/og/freihand.jpg?v=2',
    ogImageAlt: 'Vorschaubild: QuixPOS Freihand per Sprachnachricht (Video, 0:58)',
    chapters: [
      { name: 'Backoffice, POS-Kasse & Telegram-Bot', startOffset: 0, endOffset: 13 },
      { name: 'Sprachnachricht: Foto & Preis ändern', startOffset: 13, endOffset: 24 },
      { name: 'KI-Transkription, Bildbearbeitung & Preis-Update', startOffset: 24, endOffset: 36 },
      { name: 'Live-Synchronisierung auf Backoffice, POS & Telegram', startOffset: 36, endOffset: 46 },
      { name: 'Ergebnis: 20 Sekunden & 2,8 Cent Kosten', startOffset: 46, endOffset: 58 },
    ],
    keywords: [
      'QuixPOS',
      'Freihand',
      'Sprachnachricht',
      'Sprachsteuerung',
      'Telegram-Bot',
      'KI-Assistent',
      'Bildbearbeitung',
      'Live-Sync',
      'Video',
    ],
  },
]

export function findHeroVideoIndexBySlug(slug: string | undefined): number {
  if (!slug) return -1
  const normalized = slug.trim().toLowerCase()
  return HERO_VIDEOS.findIndex((v) => v.slug === normalized)
}

export function findHeroVideoBySlug(slug: string | undefined): HeroVideo | null {
  const idx = findHeroVideoIndexBySlug(slug)
  return idx >= 0 ? HERO_VIDEOS[idx] : null
}

export function extractVideoSlugFromPath(pathname: string | undefined): string | undefined {
  if (!pathname) return undefined
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '')
  const match = /^\/videos?\/([^/]+)$/.exec(clean)
  return match ? decodeURIComponent(match[1]) : undefined
}
