/**
 * generate-sitemap.cjs
 *
 * Generates sitemap.xml with Google Image Sitemap extensions (xmlns:image)
 * for quixpos.com based on static routes, src/docs/content/** markdown pages,
 * and src/docs/docs-seo.generated.json (OG cards + UI screenshots).
 *
 * Writes to public/sitemap.xml and dist/sitemap.xml.
 *
 * Run via:
 *   node ./scripts/generate-sitemap.cjs
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'src', 'docs', 'content');
const SEO_JSON_PATH = path.join(ROOT, 'src', 'docs', 'docs-seo.generated.json');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');

const SITE_URL = 'https://quixpos.com';

function stripBom(str) {
  return str.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getGitLastMod(targetPath, fallbackDate) {
  try {
    const rel = path.relative(ROOT, targetPath).replace(/\\/g, '/');
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', rel],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) {
      return out;
    }
  } catch {
    // fallback below
  }
  return fallbackDate;
}

function parseFrontmatterId(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const colon = line.indexOf(':');
      if (colon === -1) continue;
      const key = line.slice(0, colon).trim();
      const val = line.slice(colon + 1).trim();
      if (key === 'id') return val;
    }
  }
  return '';
}

function sortKey(item) {
  const name = typeof item === 'string' ? item : item?.name ?? '';
  const m = name.match(/^(\d+)-/);
  return m ? parseInt(m[1], 10) : 9999;
}

function loadSeoManifest() {
  if (!fs.existsSync(SEO_JSON_PATH)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(SEO_JSON_PATH, 'utf8'));
    return parsed?.pages || {};
  } catch {
    return {};
  }
}

function collectImagesForDoc(seoRec) {
  if (!seoRec) return [];
  const images = [];
  const seen = new Set();

  if (seoRec.ogImage) {
    const loc = `${SITE_URL}${seoRec.ogImage}`;
    seen.add(loc);
    images.push({
      loc,
      title: seoRec.title,
      caption: seoRec.ogImageAlt || seoRec.title,
    });
  }

  for (const shot of seoRec.screenshots || []) {
    const loc = `${SITE_URL}${shot.url}`;
    if (seen.has(loc)) continue;
    seen.add(loc);
    images.push({
      loc,
      title: shot.caption || seoRec.title,
      caption: shot.caption || seoRec.title,
    });
  }

  return images;
}

function writeToTargets(filename, content) {
  const targets = [path.join(PUBLIC_DIR, filename)];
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

async function fetchPublishedBlogUrls(fallbackDate) {
  const apiBase = (process.env.BLOG_SSG_API_URL || process.env.API_PROXY_TARGET || 'http://127.0.0.1:4300').replace(/\/+$/, '');
  try {
    const res = await fetch(`${apiBase}/api/blog`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const data = await res.json();
    const posts = Array.isArray(data?.posts) ? data.posts : [];
    const seriesList = Array.isArray(data?.seriesList) ? data.seriesList : [];
    const results = [];
    for (const s of seriesList) {
      if (!s || !s.slug) continue;
      const matchingPosts = posts.filter(
        (p) => p?.seriesSlug && p.seriesSlug.toLowerCase() === s.slug.toLowerCase(),
      );
      const latestRaw =
        matchingPosts
          .map((p) => p.updatedAt || p.publishedAt || p.createdAt || '')
          .sort()
          .reverse()[0] || '';
      const lastmod = /^\d{4}-\d{2}-\d{2}/.test(latestRaw) ? latestRaw.slice(0, 10) : fallbackDate;
      results.push({
        loc: `${SITE_URL}/blog/series/${encodeURIComponent(s.slug)}`,
        priority: '0.78',
        changefreq: 'weekly',
        lastmod,
        images: [
          {
            loc: `${SITE_URL}/blog/og/series-${encodeURIComponent(s.slug)}.jpg`,
            title: `${s.title} – QuixPOS Blog Serie`,
            caption: `Artikelserie „${s.title}“ im QuixPOS Blog`,
          },
        ],
      });
    }
    for (const p of posts) {
      if (!p || !p.slug) continue;
      let contentMd = '';
      try {
        const detailRes = await fetch(`${apiBase}/api/blog/${encodeURIComponent(p.slug)}`, {
          signal: AbortSignal.timeout(4000),
        });
        if (detailRes.ok) {
          const detailJson = await detailRes.json();
          contentMd = detailJson?.post?.contentMd || '';
        }
      } catch {
        /* ignore detail error */
      }
      const rawDate = p.updatedAt || p.publishedAt || p.createdAt || '';
      const lastmod = /^\d{4}-\d{2}-\d{2}/.test(rawDate) ? rawDate.slice(0, 10) : fallbackDate;
      const images = [];
      const seen = new Set();
      const pushImg = (rawUrl, caption) => {
        if (!rawUrl || (!rawUrl.startsWith('/') && !/^https?:\/\//i.test(rawUrl))) return;
        const loc = rawUrl.startsWith('http') ? rawUrl : `${SITE_URL}${rawUrl}`;
        if (seen.has(loc)) return;
        seen.add(loc);
        images.push({
          loc,
          title: caption || p.title,
          caption: caption || p.title,
        });
      };
      pushImg(`/blog/og/${encodeURIComponent(p.slug)}.jpg`, `${p.title} – QuixPOS Blog`);
      if (p.coverImageUrl) pushImg(p.coverImageUrl, p.title);
      const imgRe = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+[^)]*)?\)/g;
      let m;
      while ((m = imgRe.exec(contentMd)) !== null) {
        const cap = m[1].trim();
        pushImg(m[2].trim(), cap && cap !== 'image' ? cap : p.title);
      }
      results.push({
        loc: `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`,
        priority: '0.75',
        changefreq: 'monthly',
        lastmod,
        images,
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function build() {
  const fallbackToday = new Date().toISOString().split('T')[0];
  const headDate = getGitLastMod(ROOT, fallbackToday);
  const seoPages = loadSeoManifest();
  const hubSeo = seoPages['uebersicht'];

  const staticUrls = [
    {
      loc: `${SITE_URL}/`,
      priority: '1.0',
      changefreq: 'weekly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/og-image.png`,
          title: 'QuixPOS – Das effiziente Kassensystem für den Einzelhandel',
          caption: 'QuixPOS – KassenSichV-konformes Kassensystem für Web, Android & Windows',
        },
      ],
    },
    {
      loc: `${SITE_URL}/video/installation`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/video/og/installation.jpg`,
          title: 'QuixPOS Server-Installation (Video)',
          caption: 'Vorschaubild: QuixPOS Server-Installation (Video, 1:19)',
        },
      ],
    },
    {
      loc: `${SITE_URL}/video/pairing-tse`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/video/og/pairing-tse.jpg`,
          title: 'Kassen-Pairing & TSE einrichten (Video)',
          caption: 'Vorschaubild: QuixPOS Kassen-Pairing & TSE einrichten (Video, 1:54)',
        },
      ],
    },
    {
      loc: `${SITE_URL}/video/ki-verkauf`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/video/og/ki-verkauf.jpg`,
          title: 'KI-Assistent & Verkauf am POS (Video)',
          caption: 'Vorschaubild: QuixPOS KI-Assistent & Verkauf (Video, 1:46)',
        },
      ],
    },
    {
      loc: `${SITE_URL}/video/telegram`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/video/og/telegram.jpg`,
          title: 'Telegram-Bot & KI-Assistent (Video)',
          caption: 'Vorschaubild: QuixPOS Telegram-Bot & KI-Assistent (Video, 2:49)',
        },
      ],
    },
    {
      loc: `${SITE_URL}/video/freihand`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/video/og/freihand.jpg`,
          title: 'Freihand per Sprachnachricht (Video)',
          caption: 'Vorschaubild: QuixPOS Freihand per Sprachnachricht (Video, 0:58)',
        },
      ],
    },
    { loc: `${SITE_URL}/preise`, priority: '0.9', changefreq: 'monthly', lastmod: headDate, images: [] },
    {
      loc: `${SITE_URL}/docs`,
      priority: '0.9',
      changefreq: 'weekly',
      lastmod: hubSeo?.dateModified || headDate,
      images: collectImagesForDoc(hubSeo),
    },
    {
      loc: `${SITE_URL}/3d`,
      priority: '0.7',
      changefreq: 'monthly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/3dpic.jpg`,
          title: '3D Showroom QuixPOS Kasse',
          caption: 'Interaktiver 3D-Arbeitsplatz mit QuixPOS Kasse, Backoffice und SumUp Solo',
        },
      ],
    },
    {
      loc: `${SITE_URL}/blog`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: headDate,
      images: [
        {
          loc: `${SITE_URL}/blog/og/index.jpg`,
          title: 'QuixPOS Blog',
          caption: 'QuixPOS Blog – Neuigkeiten, Praxis-Tipps & Release-Highlights',
        },
      ],
    },
    { loc: `${SITE_URL}/bugs`, priority: '0.6', changefreq: 'monthly', lastmod: headDate, images: [] },
    { loc: `${SITE_URL}/privacypolicy`, priority: '0.3', changefreq: 'yearly', lastmod: headDate, images: [] },
    { loc: `${SITE_URL}/terms`, priority: '0.3', changefreq: 'yearly', lastmod: headDate, images: [] },
  ];

  const categoryFolders = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .sort((a, b) => sortKey(a.name) - sortKey(b.name));

  const docUrls = [];

  for (const folder of categoryFolders) {
    const folderPath = path.join(CONTENT_DIR, folder.name);
    const mdFiles = fs
      .readdirSync(folderPath)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => sortKey(a) - sortKey(b));

    for (const mdFile of mdFiles) {
      const filePath = path.join(folderPath, mdFile);
      const raw = stripBom(fs.readFileSync(filePath, 'utf8'));
      const id = parseFrontmatterId(raw);
      if (!id) continue;

      // Avoid duplicate entry: /docs/uebersicht canonicalizes to /docs (already listed above)
      const seoRec = seoPages[id];
      if (seoRec?.canonicalPath === '/docs') continue;

      const lastmod = seoRec?.dateModified || getGitLastMod(filePath, headDate);
      const priority = seoRec?.kind === 'collection' ? '0.85' : '0.8';

      docUrls.push({
        loc: `${SITE_URL}${seoRec?.canonicalPath || `/docs/${id}`}`,
        priority,
        changefreq: 'weekly',
        lastmod,
        images: collectImagesForDoc(seoRec),
      });
    }
  }

  const blogUrls = await fetchPublishedBlogUrls(headDate);
  const allUrls = [...staticUrls, ...blogUrls, ...docUrls];

  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ];

  for (const item of allUrls) {
    xmlLines.push('  <url>');
    xmlLines.push(`    <loc>${escapeXml(item.loc)}</loc>`);
    if (item.lastmod) {
      xmlLines.push(`    <lastmod>${escapeXml(item.lastmod)}</lastmod>`);
    }
    if (item.changefreq) {
      xmlLines.push(`    <changefreq>${escapeXml(item.changefreq)}</changefreq>`);
    }
    if (item.priority) {
      xmlLines.push(`    <priority>${escapeXml(item.priority)}</priority>`);
    }
    for (const img of item.images || []) {
      xmlLines.push('    <image:image>');
      xmlLines.push(`      <image:loc>${escapeXml(img.loc)}</image:loc>`);
      if (img.title) xmlLines.push(`      <image:title>${escapeXml(img.title)}</image:title>`);
      if (img.caption) xmlLines.push(`      <image:caption>${escapeXml(img.caption)}</image:caption>`);
      xmlLines.push('    </image:image>');
    }
    xmlLines.push('  </url>');
  }

  xmlLines.push('</urlset>');
  xmlLines.push('');

  writeToTargets('sitemap.xml', xmlLines.join('\n'));
}

build().catch((err) => {
  console.error('[generate-sitemap] Error:', err);
  process.exit(1);
});
