/**
 * generate-llms-txt.cjs
 *
 * Generates English llms.txt and llms-full.txt (with full German reference docs)
 * following the llms.txt specification (https://llmstxt.org/).
 *
 * Writes to dist/ (for production builds) and public/ (for dev/preview).
 *
 * Run via:
 *   node ./scripts/generate-llms-txt.cjs
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// -- Config

const ROOT        = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'src', 'docs', 'content');
const DIST_DIR    = path.join(ROOT, 'dist');
const PUBLIC_DIR  = path.join(ROOT, 'public');

const SITE_TITLE = 'QuixPOS';
const SITE_SUMMARY =
  'QuixPOS is a German KassenSichV-compliant point-of-sale (POS) and article management system for retail. ' +
  'Powered by an optimized pure-Rust backend with zero external runtime dependencies beyond standard system libraries ' +
  '(libc / glibc / libcpp) and optional deep AI integration that speeds up typical tasks by 1,000× at sub-cent cost, ' +
  'it runs either in the cloud (free shared tier or €9.90/month dedicated instance) or self-hosted on-premise on ' +
  'Windows, Android, or Linux (x86_64/Intel and ARM64 such as Raspberry Pi or AWS EC2).';
const SITE_URL = 'https://quixpos.com';

const CATEGORY_EN = {
  '01-erste-schritte':              'Getting Started & Overview',
  '02-android-kasse-betrieb':       'Android POS: Daily Checkout & Sales',
  '03-android-hardware-druck-tse':  'Android POS: Printers, TSE, Scanners & Customer Display',
  '04-android-zahlungen-sumup':     'Android POS: Card Payments with SumUp',
  '05-android-einstellungen-sync':  'Android POS: Settings, Sync & Backups',
  '06-windows-server-installation': 'Windows Server (quixPosServer): Installation & Operations',
  '07-verwaltung-artikel-katalog':  'QuixPOS Mgmt: Articles, Categories & Labels',
  '08-verwaltung-lager-einkauf':    'QuixPOS Mgmt: Purchasing, Receiving & Inventory',
  '09-verwaltung-verkauf-kunden':   'QuixPOS Mgmt: Sales, Shipping & Customers',
  '10-verwaltung-einstellungen-ki': 'QuixPOS Mgmt: Settings, Print Agent & AI Assistant',
  '11-fehlerbehebung-faq':          'Troubleshooting & FAQ',
};

const PAGE_EN = {
  'systemuebersicht': {
    title: 'System Overview',
    description: 'High-level component architecture covering backend sync, TSE fiscalization, SumUp, ESC/POS receipt printers, and peripherals.',
  },
  'downloads-releases': {
    title: 'Downloads & Releases',
    description: 'Official releases and installers: Android POS APK, Windows & Android on-premise server betas, QuixPOS2JTL, Web POS, and CloudTSE.',
  },
  'quixpos2jtl-uebersicht': {
    title: 'QuixPOS2JTL Overview',
    description: 'How QuixPOS2JTL connects QuixPOS terminals to an existing JTL-Wawi ERP database.',
  },
  'quixpos2jtl-konfiguration': {
    title: 'QuixPOS2JTL Configuration & Pairing',
    description: 'The 7 settings tabs in QuixPOS2JTL: database connection, networking, TLS certificates, and POS terminal pairing.',
  },
  'kassenuebersicht': {
    title: 'POS Interface & Quick Start',
    description: 'Layout of the POS checkout screen, live receipt ticket, status bar, and quick-action controls.',
  },
  'bedienung-navigation': {
    title: 'Keyboard, Barcode Scanner & Touch',
    description: 'Fast counter workflows using keyboard shortcuts, hardware barcode scanners, and touchscreens.',
  },
  'zahlung-bar': {
    title: 'Cash Payments & Change Calculator',
    description: 'Accepting cash payments, quick denomination buttons, and automatic change calculation.',
  },
  'zahlung-karte': {
    title: 'Card Payments & SumUp Terminals',
    description: 'Card checkout with SumUp Air, Lite, Solo (Bluetooth/Wi-Fi or CloudSDK), and stationary O.P.I.-compatible terminals.',
  },
  'beleg-parken': {
    title: 'Parked Receipts',
    description: 'Temporarily parking open transactions and resuming them later.',
  },
  'storno-korrekturen': {
    title: 'Voids, Quantities & Line Edits',
    description: 'Editing item quantities, applying discounts, adjusting VAT rates, or voiding receipt lines.',
  },
  'retouren-gutschriften': {
    title: 'Returns & Credit Notes',
    description: 'Recording product returns linked to original receipts and issuing refunds.',
  },
  'belegsuche-historie': {
    title: 'Receipt History & Reprints',
    description: 'Searching completed receipts, reprinting copies, and assigning customer records.',
  },
  'katalog-suche': {
    title: 'Catalog Search & Tiles',
    description: 'Searching products, filtering categories, and customizing POS product tile grids.',
  },
  'artikel-varianten': {
    title: 'Variants & Attributes',
    description: 'Selling items with sizes, colors, options, or custom attributes.',
  },
  'freie-positionen': {
    title: 'Custom Line Items & Special Prices',
    description: 'Ringing up ad-hoc manual line items without pre-creating catalog entries.',
  },
  'einstellungen-stammdaten': {
    title: 'Store Master Data',
    description: 'Configuring register ID, company address, tax identifiers, and receipt header/footer texts.',
  },
  'einstellungen-tse': {
    title: 'TSE & Fiscalization (KassenSichV)',
    description: 'Setting up certified German Technical Security Devices (USB TSE, SD-card TSE, and CloudTSE).',
  },
  'einstellungen-drucker': {
    title: 'Receipt Printers & Templates',
    description: 'Connecting ESC/POS network/USB receipt printers (e.g., Epson) and customizing receipt templates.',
  },
  'einstellungen-sumup': {
    title: 'Card Terminal & SumUp Setup',
    description: 'Pairing SumUp Air, Lite, and Solo terminals via API keys and merchant codes.',
  },
  'einstellungen-sync': {
    title: 'Backend Sync & Offline Mode',
    description: 'Automatic catalog/sales synchronization with the QuixPOS backend or JTL-Wawi, pairing credentials, and offline resilience.',
  },
  'einstellungen-email': {
    title: 'Email & Digital Receipts',
    description: 'Configuring SMTP servers for paperless digital receipt delivery and bookkeeping exports.',
  },
  'einstellungen-importexport': {
    title: 'Import, Export & QR Config',
    description: 'Exporting terminal configuration as a QR code to provision additional POS registers in seconds.',
  },
  'einstellungen-ui-themes': {
    title: 'Themes & Customer Display',
    description: 'Customizing UI themes (Dark, Light, Gruvbox), tile sizes, and pairing an external customer display.',
  },
  'tagesabschluss-zbon': {
    title: 'End-of-Day Closing & Z-Report',
    description: 'Performing daily closings, cash drawer counts, and printing fiscal Z-reports.',
  },
  'datensicherung-backups': {
    title: 'Data Safety & Backups',
    description: 'Creating local backups, exporting register data, and safeguarding POS state.',
  },
};

// -- Helpers

function stripBom(str) {
  return str.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

function parseFrontmatter(raw) {
  const fm = {};
  let body = raw;
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const colon = line.indexOf(':');
      if (colon === -1) continue;
      fm[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
    }
    body = match[2];
  }
  return {
    id:          fm['id']          ?? '',
    title:       fm['title']       ?? '',
    description: fm['description'] ?? '',
    body,
  };
}

function sortKey(item) {
  const name = typeof item === 'string' ? item : item?.name ?? '';
  const m = name.match(/^(\d+)-/);
  return m ? parseInt(m[1], 10) : 9999;
}

function readCategory(jsonPath) {
  try {
    return JSON.parse(stripBom(fs.readFileSync(jsonPath, 'utf8')));
  } catch {
    return null;
  }
}

function stripMarkdown(md) {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/_{1,3}([^_]+)_{1,3}/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/^---+$/gm, '')
    .replace(/\| ?:?-+:? ?/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function readLatestAndroidApkUrl() {
  const apkHelper = path.join(ROOT, 'src', 'apkDownload.ts');
  if (fs.existsSync(apkHelper)) {
    const raw = fs.readFileSync(apkHelper, 'utf8');
    const fileMatch = raw.match(/FALLBACK_ANDROID_APK_FILE\s*=\s*'([^']+)'/);
    if (fileMatch) {
      return `https://pos.quixpos.com/candidate/${fileMatch[1]}`;
    }
  }
  return null;
}

function buildTechnicalOverview(introLine) {
  return [
    introLine,
    '',
    '**Pricing & Editions**',
    '',
    'All three editions include the exact same full feature set with no feature gating, and users can switch between any tier in either direction at any time:',
    '',
    '- **Shared Cloud Instance — Free (€0/month)**: Hosted on shared EU cloud infrastructure with daily backups; ready immediately for small shops and evaluation.',
    '- **Dedicated Cloud Instance — €9.90/month** (incl. VAT, cancelable anytime): Isolated EU cloud instance with reserved compute resources, scheduled updates, and daily backups.',
    '- **On-Premise — €99 one-time license (free during beta until mid-2027; commercial license available June 1, 2027)**: Self-hosted license including 1 year of updates and personal support. Runs natively on **Windows**, **Android**, or **Linux** — supporting both **Intel/AMD (x86_64)** and **ARM64** hardware, such as a Raspberry Pi, Windows Service, Android server app, or AWS EC2 (Intel `t3` or ARM Graviton `t4g` instances).',
    '- Billing notes: All prices include statutory VAT; EU B2B customers with a valid VAT ID receive Reverse Charge net invoices, and every payment includes a ZUGFeRD / XRechnung e-invoice.',
    '',
    '**Architecture & Tech Stack**',
    '',
    '- **Pure-Rust Backend**: Highly optimized, natively compiled **Rust** backend with **zero external runtime dependencies** beyond standard OS libraries (`libc` / `glibc` / `libcpp`). Runs fast even on modest hardware with no JVM, Node.js, Python runtime, or separate web server required. The database/backend can run directly on the POS device itself (Android server app), on a local server, or as a cloud service.',
    '- **Optional Deep AI Integration**: The backend features optional deep AI integration directly wired into article management and backend tools, accelerating typical administrative and catalog tasks (such as bulk price updates or category-wide edits) by **1,000× at sub-cent cost**.',
    '- **Article Management Frontend (Backoffice)**: Built as a modern **SPA / PWA** for catalog, pricing, inventory, and label printing. On cloud plans it is cloud-hosted; on on-premise installations it is served directly by the local Rust backend.',
    '- **POS Client (SPA/PWA + Native Android App)**: Available both as a browser **SPA / PWA** (`pos.quixpos.com`) and as a **native Android app** (`.apk`, arm64, Android 11+). The Android POS app also includes an embedded tab for the **Article Management PWA**, allowing staff to manage articles right from the POS tablet. Works offline and syncs automatically when connectivity returns.',
    '- **Authentication**:',
    '  - **Cloud-hosted (shared & dedicated)**: **Google Sign-In (SSO) only** — no extra passwords.',
    '  - **On-Premise**: Local **password authentication** — completely self-contained without any cloud or Google account dependency.',
    '- **POS-to-Backend Linking**: POS terminals automatically discover the backend on the local network via **Bonjour (mDNS / ZeroConf)** and pair securely with a **PIN** (manual host/port/TLS and optional `QuixPOS2JTL` sync for JTL-Wawi are also supported).',
    '',
    '**Retail Hardware & German Fiscal Compliance**',
    '',
    '- **Fiscalization (KassenSichV)**: Supports certified German TSE modules on USB stick, SD card, or via CloudTSE.',
    '- **Card Terminals**: Native integration for **SumUp Air**, **SumUp Lite**, **SumUp Solo** (Bluetooth/Wi-Fi or CloudSDK for Web POS), and stationary **O.P.I.-compatible** terminals.',
    '- **Peripherals**: ESC/POS network and USB receipt printers (e.g., Epson TM-m30III / TM-T88), Zebra label printers (e.g., ZD420), barcode scanners, cash drawers, and optional customer displays (e.g., compact Android tablet paired with SumUp).',
  ];
}

function writeToTargets(filename, content) {
  const targets = [
    path.join(PUBLIC_DIR, filename),
  ];
  if (fs.existsSync(DIST_DIR)) {
    targets.push(path.join(DIST_DIR, filename));
  }

  for (const target of targets) {
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(target, content, 'utf8');
    const kb = (fs.statSync(target).size / 1024).toFixed(1);
    console.log(`${filename} written to ${target} (${kb} KB)`);
  }
}

// -- Build

async function fetchPublishedBlogPosts() {
  const apiBase = (process.env.BLOG_SSG_API_URL || process.env.API_PROXY_TARGET || 'http://127.0.0.1:4300').replace(/\/+$/, '');
  try {
    const listRes = await fetch(`${apiBase}/api/blog`, { signal: AbortSignal.timeout(4000) });
    if (!listRes.ok) return { posts: [], seriesList: [] };
    const listJson = await listRes.json();
    const summaries = Array.isArray(listJson?.posts) ? listJson.posts : [];
    const seriesList = Array.isArray(listJson?.seriesList) ? listJson.seriesList : [];
    const out = [];
    for (const s of summaries) {
      if (!s?.slug) continue;
      try {
        const detailRes = await fetch(`${apiBase}/api/blog/${encodeURIComponent(s.slug)}`, {
          signal: AbortSignal.timeout(4000),
        });
        if (detailRes.ok) {
          const detailJson = await detailRes.json();
          if (detailJson?.post) {
            out.push(detailJson.post);
            continue;
          }
        }
      } catch {
        /* fallback to summary */
      }
      out.push(s);
    }
    return { posts: out, seriesList };
  } catch {
    return { posts: [], seriesList: [] };
  }
}

async function build() {
  const categoryFolders = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .sort((a, b) => sortKey(a.name) - sortKey(b.name));

  const sections = [];

  for (const folder of categoryFolders) {
    const folderPath = path.join(CONTENT_DIR, folder.name);
    const catMeta    = readCategory(path.join(folderPath, '_category.json'));
    if (!catMeta) continue;

    const mdFiles = fs
      .readdirSync(folderPath)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => sortKey(a.name) - sortKey(b.name));

    const pages = [];
    for (const mdFile of mdFiles) {
      const raw = stripBom(fs.readFileSync(path.join(folderPath, mdFile), 'utf8'));
      const { id, title, description, body } = parseFrontmatter(raw);
      const en = PAGE_EN[id];
      pages.push({
        id,
        title:       en?.title       ?? title,
        description: en?.description ?? description,
        deTitle:     title,
        deDesc:      description,
        body,
      });
    }

    if (pages.length === 0) continue;
    sections.push({
      folderName: folder.name,
      catTitle:   CATEGORY_EN[folder.name] ?? catMeta.title,
      deCatTitle: catMeta.title,
      pages,
    });
  }

  const apkUrl = readLatestAndroidApkUrl();
  const indexOverviewLines = buildTechnicalOverview(
    'Website language: German (`de-DE`). This `llms.txt` provides an English technical overview and curated index.',
  );
  const fullOverviewLines = buildTechnicalOverview(
    'Website language: German (`de-DE`). This `llms-full.txt` provides an English technical overview followed by the full German documentation text.',
  );

  // 1. Generate llms.txt (English overview + curated index)
  const indexLines = [];
  indexLines.push(`# ${SITE_TITLE}`);
  indexLines.push('');
  indexLines.push(`> ${SITE_SUMMARY}`);
  indexLines.push('');
  indexLines.push(...indexOverviewLines);
  indexLines.push('');

  indexLines.push('## Key Pages & Live Demos');
  indexLines.push('');
  indexLines.push(`- [Homepage](${SITE_URL}/): QuixPOS overview, hardware showcase, and direct server/POS downloads (German).`);
  indexLines.push(`- [Pricing & Editions](${SITE_URL}/preise): Comparison of Shared Cloud (€0), Dedicated Cloud (€9.90/month), and On-Premise (€99 one-time, free beta until mid-2027).`);
  indexLines.push(`- [Interactive 3D Showroom](${SITE_URL}/3d): Browser-based 3D retail counter with live POS, backoffice, barcode scanner, printer, and SumUp Solo simulation.`);
  indexLines.push('- [Live POS Demo](https://posdemo.quixpos.com): Try the QuixPOS browser SPA/PWA checkout directly.');
  indexLines.push('- [Live Article Management Demo](https://dashdemo.quixpos.com): Explore the QuixPOS Backoffice SPA/PWA.');
  indexLines.push(`- [Account & Cloud Portal](${SITE_URL}/account): Provision and manage cloud instances via Google Sign-In.`);
  indexLines.push(`- [Blog & Release News](${SITE_URL}/blog): QuixPOS updates, release notes, and practical retail POS articles (RSS: ${SITE_URL}/blog/rss.xml, Atom: ${SITE_URL}/blog/atom.xml, Markdown index: ${SITE_URL}/api/blog/index.md).`);
  indexLines.push(`- [Bug Reports & Status Tracking](${SITE_URL}/bugs): Submit bug reports and track resolution status via Google Sign-In.`);
  indexLines.push(`- [Documentation Hub](${SITE_URL}/docs): Complete German user manuals, hardware guides, and configuration references.`);
  indexLines.push('');

  indexLines.push('## Hardware Showcase Images');
  indexLines.push('');
  indexLines.push(`- [Complete POS Counter Setup](${SITE_URL}/infographics/full_pos_hero.webp): Full QuixPOS station showing a VESA-mounted main POS tablet, Epson thermal receipt printer, and customer display with integrated SumUp card terminal (also available as [AVIF](${SITE_URL}/infographics/full_pos_hero.avif)).`);
  indexLines.push(`- [Main POS Tablet on VESA Arm](${SITE_URL}/infographics/s9plus_vesa_hero.webp): Large POS tablet (Galaxy Tab S9+) in a protective frame on an articulated VESA mount with receipt printer behind it (also available as [AVIF](${SITE_URL}/infographics/s9plus_vesa_hero.avif)).`);
  indexLines.push(`- [Customer Display & SumUp Terminal](${SITE_URL}/infographics/a11_sumup_hero.webp): Compact customer display (Galaxy Tab A11) combined with a SumUp card reader in a custom desk housing showing contactless payment and tipping options (also available as [AVIF](${SITE_URL}/infographics/a11_sumup_hero.avif)).`);
  indexLines.push(`- [Backoffice & Zebra Label Printer](${SITE_URL}/infographics/backoffice_hero.webp): Desktop workstation running the QuixPOS Article Management SPA/PWA with built-in AI assistant alongside a Zebra ZD420 printing price and barcode labels (also available as [AVIF](${SITE_URL}/infographics/backoffice_hero.avif)).`);
  indexLines.push('');

  indexLines.push('## Video Walkthroughs');
  indexLines.push('');
  indexLines.push(`- [Server Installation Walkthrough (1:19)](${SITE_URL}/video/installation): Video walkthrough of installing and configuring the QuixPOS on-premise server (MP4: ${SITE_URL}/infographics/clip01-installation.mp4).`);
  indexLines.push(`- [POS Pairing & TSE Setup (1:54)](${SITE_URL}/video/pairing-tse): Video walkthrough showing PIN-based POS terminal pairing and TSE configuration (MP4: ${SITE_URL}/infographics/clip02-pairing-tse.mp4).`);
  indexLines.push(`- [AI Assistant & Live Sale (1:46)](${SITE_URL}/video/ki-verkauf): Video walkthrough showing the backend AI assistant creating categories/articles (including barcode, image, and price lookup) and completing a POS sale (MP4: ${SITE_URL}/infographics/clip03-ai-assistant-sale.mp4).`);
  indexLines.push(`- [Telegram Bot & AI Assistant (2:49)](${SITE_URL}/video/telegram): Video walkthrough showing Android POS installation with built-in server, Telegram bot setup via BotFather, creating articles with price, deposit, and images via Telegram chat, and completing a live POS sale (YouTube: https://www.youtube.com/watch?v=_Ut-nn5AgjE).`);
  indexLines.push(`- [Hands-Free Voice Editing (0:58)](${SITE_URL}/video/freihand): Video demo showing hands-free article editing via Telegram voice message — the QuixPOS AI assistant transcribes the voice command, generates a square 1024×1024 product photo on a white background, updates the price, and syncs Backoffice and POS live in 20 seconds for 2.8 cents (MP4: ${SITE_URL}/infographics/clip05-freihand.mp4).`);
  indexLines.push('');

  indexLines.push('## Direct Downloads');
  indexLines.push('');
  indexLines.push(`- [Windows Server Beta (.msi, x64)](${SITE_URL}/quixPosServer-v0.1.0-x64.msi): On-premise pure-Rust backend installer for Windows (v0.1.0, free during beta until mid-2027).`);
  if (apkUrl) {
    indexLines.push(`- [Android POS App (.apk, arm64)](${apkUrl}): Native Android POS app (Android 11+) with integrated Article Management PWA tab.`);
  }
  indexLines.push(`- [Android Server Beta (.apk)](${SITE_URL}/QuixPOSSrvApp-0.1.0-release.apk): On-premise pure-Rust backend packaged as an Android app (v0.1.0, free during beta until mid-2027).`);
  indexLines.push(`- [Linux Server Beta (ARM64 .tar.gz)](${SITE_URL}/quixPosServer-v0.1.0-aarch64.tar.gz): On-premise pure-Rust backend archive for Linux ARM64 (v0.1.0, e.g., Raspberry Pi, AWS Graviton; free during beta until mid-2027).`);
  indexLines.push(`- [Linux Server Beta (x86_64 .tar.gz)](${SITE_URL}/quixPosServer-v0.1.0-x86_64.tar.gz): On-premise pure-Rust backend archive for Linux Intel/AMD x86_64 (v0.1.0, free during beta until mid-2027).`);
  indexLines.push(`- [Windows Server Installation Guide](${SITE_URL}/docs/systemvoraussetzungen-und-installation): Graphical MSI & silent msiexec deployment, Tray monitor, HTTPS/mDNS, and firewall setup.`);
  indexLines.push('');

  const { posts: blogPosts, seriesList: blogSeriesList } = await fetchPublishedBlogPosts();
  if (blogPosts.length > 0) {
    indexLines.push('## Blog Posts');
    indexLines.push('');
    for (const s of blogSeriesList) {
      const seriesUrl = `${SITE_URL}/blog/series/${encodeURIComponent(s.slug)}`;
      indexLines.push(
        `- **Series: [${s.title}](${seriesUrl})** (${s.count} ${s.count === 1 ? 'part' : 'parts'})`,
      );
    }
    for (const post of blogPosts) {
      const url = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
      const mdUrl = `${SITE_URL}/api/blog/${encodeURIComponent(post.slug)}.md`;
      const datePart = (post.publishedAt || post.createdAt || '').slice(0, 10);
      const seriesTag = post.seriesSlug
        ? ` [Series: ${post.seriesTitle || post.seriesSlug}${post.seriesOrder ? `, Part ${post.seriesOrder}` : ''}]`
        : '';
      const prefix = datePart ? ` (${datePart})` : '';
      const desc = post.excerpt ? `: ${post.excerpt}` : '';
      indexLines.push(`- [${post.title}](${url})${seriesTag}${prefix}${desc} ([Markdown](${mdUrl}))`);
    }
    indexLines.push('');
  }

  for (const { catTitle, pages } of sections) {
    indexLines.push(`## ${catTitle}`);
    indexLines.push('');
    for (const { id, title, description } of pages) {
      const url = `${SITE_URL}/docs/${id}`;
      const desc = description ? `: ${description}` : '';
      indexLines.push(`- [${title}](${url})${desc}`);
    }
    indexLines.push('');
  }

  indexLines.push('## Support & Bug Reports');
  indexLines.push('');
  indexLines.push(`- [Bug Reports & Support Portal](${SITE_URL}/bugs): Submit bug reports, report documentation issues, and track resolution status.`);
  indexLines.push('- Email: quixpos@gmail.com');
  indexLines.push('- Telegram: [@sebseb7](https://t.me/sebseb7)');
  indexLines.push('');

  indexLines.push('## Optional');
  indexLines.push('');
  indexLines.push(`- [Full Documentation (llms-full.txt)](${SITE_URL}/llms-full.txt): English technical overview followed by the full text of all German documentation pages.`);
  indexLines.push(`- [Privacy Policy](${SITE_URL}/privacypolicy): Data protection information (German).`);
  indexLines.push(`- [Terms of Service](${SITE_URL}/terms): Terms for QuixPOS cloud and test instances (German).`);
  indexLines.push('');

  writeToTargets('llms.txt', indexLines.join('\n'));

  // 2. Generate llms-full.txt (English overview + full reference documentation text)
  const fullLines = [];
  fullLines.push(`# ${SITE_TITLE} — Full Documentation`);
  fullLines.push('');
  fullLines.push(`> ${SITE_SUMMARY}`);
  fullLines.push('');
  fullLines.push(...fullOverviewLines);
  fullLines.push('');
  fullLines.push('---');
  fullLines.push('');
  fullLines.push('## Hardware Showcase Images');
  fullLines.push('');
  fullLines.push(`- [Complete POS Counter Setup](${SITE_URL}/infographics/full_pos_hero.webp): Full QuixPOS station showing a VESA-mounted main POS tablet, Epson thermal receipt printer, and customer display with integrated SumUp card terminal (AVIF: ${SITE_URL}/infographics/full_pos_hero.avif).`);
  fullLines.push(`- [Main POS Tablet on VESA Arm](${SITE_URL}/infographics/s9plus_vesa_hero.webp): Large POS tablet (Galaxy Tab S9+) in a protective frame on an articulated VESA mount with receipt printer behind it (AVIF: ${SITE_URL}/infographics/s9plus_vesa_hero.avif).`);
  fullLines.push(`- [Customer Display & SumUp Terminal](${SITE_URL}/infographics/a11_sumup_hero.webp): Compact customer display (Galaxy Tab A11) combined with a SumUp card reader in a custom desk housing showing contactless payment and tipping options (AVIF: ${SITE_URL}/infographics/a11_sumup_hero.avif).`);
  fullLines.push(`- [Backoffice & Zebra Label Printer](${SITE_URL}/infographics/backoffice_hero.webp): Desktop workstation running the QuixPOS Article Management SPA/PWA with built-in AI assistant alongside a Zebra ZD420 printing price and barcode labels (AVIF: ${SITE_URL}/infographics/backoffice_hero.avif).`);
  fullLines.push('');
  fullLines.push('## Video Walkthroughs');
  fullLines.push('');
  fullLines.push(`- [Server Installation Walkthrough (1:19)](${SITE_URL}/video/installation): Video walkthrough of installing and configuring the QuixPOS on-premise server (MP4: ${SITE_URL}/infographics/clip01-installation.mp4).`);
  fullLines.push(`- [POS Pairing & TSE Setup (1:54)](${SITE_URL}/video/pairing-tse): Video walkthrough showing PIN-based POS terminal pairing and TSE configuration (MP4: ${SITE_URL}/infographics/clip02-pairing-tse.mp4).`);
  fullLines.push(`- [AI Assistant & Live Sale (1:46)](${SITE_URL}/video/ki-verkauf): Video walkthrough showing the backend AI assistant creating categories/articles (including barcode, image, and price lookup) and completing a POS sale (MP4: ${SITE_URL}/infographics/clip03-ai-assistant-sale.mp4).`);
  fullLines.push(`- [Telegram Bot & AI Assistant (2:49)](${SITE_URL}/video/telegram): Video walkthrough showing Android POS installation with built-in server, Telegram bot setup via BotFather, creating articles with price, deposit, and images via Telegram chat, and completing a live POS sale (YouTube: https://www.youtube.com/watch?v=_Ut-nn5AgjE).`);
  fullLines.push(`- [Hands-Free Voice Editing (0:58)](${SITE_URL}/video/freihand): Video demo showing hands-free article editing via Telegram voice message — the QuixPOS AI assistant transcribes the voice command, generates a square 1024×1024 product photo on a white background, updates the price, and syncs Backoffice and POS live in 20 seconds for 2.8 cents (MP4: ${SITE_URL}/infographics/clip05-freihand.mp4).`);
  fullLines.push('');
  fullLines.push('---');
  fullLines.push('');
  if (blogPosts.length > 0) {
    fullLines.push('## Blog Posts');
    fullLines.push('');
    for (const post of blogPosts) {
      const url = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
      fullLines.push(`### [${post.title}](${url})`);
      if (post.seriesSlug) {
        const seriesUrl = `${SITE_URL}/blog/series/${encodeURIComponent(post.seriesSlug)}`;
        fullLines.push(
          `Series: [${post.seriesTitle || post.seriesSlug}](${seriesUrl})${post.seriesOrder ? ` — Part ${post.seriesOrder}` : ''}`,
        );
      }
      if (post.excerpt) {
        fullLines.push('');
        fullLines.push(post.excerpt);
      }
      if (post.contentMd) {
        fullLines.push('');
        fullLines.push(post.contentMd.trim());
      }
      fullLines.push('');
      fullLines.push('---');
      fullLines.push('');
    }
  }

  fullLines.push('## Reference Documentation (German Source Manuals)');
  fullLines.push('');

  for (const { catTitle, deCatTitle, pages } of sections) {
    const catHeading = catTitle === deCatTitle ? catTitle : `${catTitle} (${deCatTitle})`;
    fullLines.push(`## ${catHeading}`);
    fullLines.push('');
    for (const { id, title, description, deTitle, body } of pages) {
      const url = `${SITE_URL}/docs/${id}`;
      fullLines.push(`### [${title} — ${deTitle}](${url})`);
      if (description) {
        fullLines.push('');
        fullLines.push(description);
      }
      fullLines.push('');
      fullLines.push(stripMarkdown(body));
      fullLines.push('');
      fullLines.push('---');
      fullLines.push('');
    }
  }

  writeToTargets('llms-full.txt', fullLines.join('\n'));
}

build().catch((err) => {
  console.error('[generate-llms-txt] Error:', err);
  process.exit(1);
});
