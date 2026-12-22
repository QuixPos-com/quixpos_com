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

const LIVE_MANIFEST_URL = 'https://pos.quixpos.com/android-apk.json';

const MANIFEST_CANDIDATES = [
  path.resolve(ROOT, '../posdemo_quixpos_com/dist/android-apk.json'),
  path.resolve(ROOT, '../Pos420/web/public/android-apk.json'),
  path.resolve(ROOT, '../Pos420/dist-web/android-apk.json'),
  'C:/src/Pos420/web/public/android-apk.json',
  'C:/src/Pos420/dist-web/android-apk.json',
];

function extractApkFile(manifest) {
  const file = typeof manifest?.file === 'string' ? manifest.file.trim() : '';
  if (!file || !/^QuixPOS-[A-Za-z0-9._-]+\.apk$/i.test(file)) {
    return null;
  }
  return file;
}

async function resolveApkFile() {
  try {
    const res = await fetch(LIVE_MANIFEST_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const file = extractApkFile(await res.json());
      if (file) {
        return { file, source: LIVE_MANIFEST_URL };
      }
    }
  } catch {
    // Fall back to local manifests
  }

  for (const manifestPath of MANIFEST_CANDIDATES) {
    if (!fs.existsSync(manifestPath)) continue;
    try {
      const file = extractApkFile(JSON.parse(fs.readFileSync(manifestPath, 'utf8')));
      if (file) {
        return { file, source: manifestPath };
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

async function syncApkLink() {
  if (!fs.existsSync(DOC_FILE)) {
    return;
  }

  try {
    const resolved = await resolveApkFile();
    if (!resolved) {
      console.warn('[sync-apk-link] No valid APK manifest found; leaving fallback unchanged.');
      return;
    }

    const { file, source } = resolved;
    const targetUrl = `https://pos.quixpos.com/${file}`;
    const rawDoc = fs.readFileSync(DOC_FILE, 'utf8');
    const updatedDoc = rawDoc.replace(
      /https:\/\/pos\.quixpos\.com\/(?:quixpos-latest\.apk|QuixPOS-[A-Za-z0-9._-]+\.apk)/g,
      targetUrl,
    );

    if (updatedDoc !== rawDoc) {
      fs.writeFileSync(DOC_FILE, updatedDoc, 'utf8');
      console.log(`[sync-apk-link] Updated APK link -> ${targetUrl} (from ${source})`);
    } else {
      console.log(`[sync-apk-link] APK link up to date (${targetUrl})`);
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
