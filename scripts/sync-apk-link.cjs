'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DOC_FILE = path.join(
  ROOT,
  'src',
  'docs',
  'content',
  '01-installation',
  '01-downloads-releases.md',
);
const APK_HELPER_FILE = path.join(ROOT, 'src', 'apkDownload.ts');

const CHANNEL = 'candidate';
const LIVE_MANIFEST_URL = `https://pos.quixpos.com/${CHANNEL}/android-apk.json`;

const MANIFEST_CANDIDATES = [
  path.resolve(ROOT, `../posdemo_quixpos_com/dist/${CHANNEL}/android-apk.json`),
];

function extractApkInfo(manifest) {
  const file = typeof manifest?.file === 'string' ? manifest.file.trim() : '';
  if (!file || !/^QuixPOS-[A-Za-z0-9._-]+\.apk$/i.test(file)) {
    return null;
  }
  const rawUrl =
    typeof manifest?.url === 'string' && manifest.url.trim()
      ? manifest.url.trim()
      : `/${CHANNEL}/${file}`;
  return {
    file,
    url: new URL(rawUrl, 'https://pos.quixpos.com').href,
  };
}

async function resolveApkFile() {
  try {
    const res = await fetch(LIVE_MANIFEST_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const info = extractApkInfo(await res.json());
      if (info) {
        return { ...info, source: LIVE_MANIFEST_URL };
      }
    }
  } catch {
    // Fall back to local candidate manifest
  }

  for (const manifestPath of MANIFEST_CANDIDATES) {
    if (!fs.existsSync(manifestPath)) continue;
    try {
      const info = extractApkInfo(JSON.parse(fs.readFileSync(manifestPath, 'utf8')));
      if (info) {
        return { ...info, source: manifestPath };
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

async function syncApkLink() {
  try {
    const resolved = await resolveApkFile();
    if (!resolved) {
      console.warn('[sync-apk-link] No valid APK manifest found; leaving fallback unchanged.');
      return;
    }

    const { file, url: targetUrl, source } = resolved;

    if (fs.existsSync(DOC_FILE)) {
      const rawDoc = fs.readFileSync(DOC_FILE, 'utf8');
      const updatedDoc = rawDoc.replace(
        /https:\/\/pos\.quixpos\.com\/(?:(?:release|candidate|snapshot)\/)?(?:quixpos-latest\.apk|QuixPOS-[A-Za-z0-9._-]+\.apk)/g,
        targetUrl,
      );

      if (updatedDoc !== rawDoc) {
        fs.writeFileSync(DOC_FILE, updatedDoc, 'utf8');
        console.log(`[sync-apk-link] Updated APK link -> ${targetUrl} (from ${source})`);
      } else {
        console.log(`[sync-apk-link] APK link up to date (${targetUrl})`);
      }
    }

    if (fs.existsSync(APK_HELPER_FILE)) {
      const rawHelper = fs.readFileSync(APK_HELPER_FILE, 'utf8');
      const updatedHelper = rawHelper.replace(
        /FALLBACK_ANDROID_APK_FILE = '[^']+'/,
        `FALLBACK_ANDROID_APK_FILE = '${file}'`,
      );
      if (updatedHelper !== rawHelper) {
        fs.writeFileSync(APK_HELPER_FILE, updatedHelper, 'utf8');
        console.log(`[sync-apk-link] Updated FALLBACK_ANDROID_APK_FILE -> ${file}`);
      }
    }
  } catch (err) {
    console.warn('[sync-apk-link] Skipped:', err.message);
  }
}

void syncApkLink();
