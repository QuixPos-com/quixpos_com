'use strict';

/**
 * sync-android-changelog.cjs
 *
 * Pulls https://github.com/QuixPos-com/QuixPOS-Android-Changelog.git into a
 * local cache checkout, builds a structured bilingual index (`index.json`)
 * and interactive viewer (`index.html`), copies the raw markdown entries,
 * and writes the result to `public/android_changelog/` (and `dist/android_changelog/`
 * when `dist/` exists, unless `--public-only` is passed).
 *
 * POS Android installations can fetch:
 *   https://quixpos.com/android_changelog/index.json
 * and resolve the exact changelog entries between their installed `buildId`
 * (e.g. `2612140250-726b5cc`) and the `release` / `candidate` / `snapshot`
 * channel `buildId` (e.g. `2612220216-f325554`).
 *
 * CLI flags:
 *   --public-only        Only write to public/android_changelog (used before vite build)
 *   --offline            Skip remote git fetch & live channel HTTP requests
 *   --source <dir>       Read changelog markdown from an explicit local directory
 *   --no-pos-repo        Skip optional read-only Pos420 git commit metadata enrichment
 *
 * Environment overrides:
 *   ANDROID_CHANGELOG_REPO_URL   Git URL to clone/pull from
 *   ANDROID_CHANGELOG_DIR        Explicit local changelog directory (skips git sync)
 *   ANDROID_CHANGELOG_OFFLINE    Set to "1" to run offline
 *   POS420_REPO_DIR              Optional path to local Pos420 git repo for commit timestamps/ancestry
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_REPO_URL =
  'https://github.com/QuixPos-com/QuixPOS-Android-Changelog.git';
const CACHE_DIR = path.join(ROOT, '.cache', 'QuixPOS-Android-Changelog');
const SIBLING_CHANGELOG_DIR = path.resolve(ROOT, '../QuixPOS-Android-Changelog');
const LOCAL_MANIFEST_ROOT = path.resolve(ROOT, '../posdemo_quixpos_com/dist');
const MANIFEST_ORIGIN = 'https://pos.quixpos.com';
const CHANNELS = ['release', 'candidate', 'snapshot'];
const OUTPUT_SUBDIR = 'android_changelog';
const PUBLIC_OUT_DIR = path.join(ROOT, 'public', OUTPUT_SUBDIR);
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_OUT_DIR = path.join(DIST_DIR, OUTPUT_SUBDIR);
const BUILD_STAMP_TIMEZONE = 'Europe/Berlin';
const README_FILENAME_REGEX = /^readme(?:\.[a-z-]+)?\.md$/i;

const LOCALE_CONFIG = {
  en: {
    dirName: 'en',
    readme: 'README.md',
    dateLabels: ['Date'],
    shortSummaryHeadings: ['Short Summary'],
    summaryHeadings: ['Summary'],
  },
  de: {
    dirName: 'de',
    readme: 'README.de.md',
    dateLabels: ['Datum', 'Date'],
    shortSummaryHeadings: ['Kurzzusammenfassung', 'Short Summary'],
    summaryHeadings: ['Zusammenfassung', 'Summary'],
  },
};

function normalizeNewlines(text) {
  return String(text ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function runGit(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function formatBuildStampFromUnix(unixSeconds, timeZone = BUILD_STAMP_TIMEZONE) {
  if (!Number.isFinite(unixSeconds)) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(unixSeconds * 1000));
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  if (!map.year || !map.month || !map.day || !map.hour || !map.minute) {
    return null;
  }
  return `${map.year}${map.month}${map.day}${map.hour}${map.minute}`;
}

function parseSection(content, headings) {
  let headingMatch = null;
  for (const heading of headings) {
    const escaped = escapeRegExp(heading);
    headingMatch = content.match(new RegExp(`^##\\s+${escaped}\\s*$`, 'im'));
    if (headingMatch && headingMatch.index !== undefined) {
      break;
    }
  }
  if (!headingMatch || headingMatch.index === undefined) {
    return '';
  }
  const afterHeading = content.slice(headingMatch.index + headingMatch[0].length);
  const nextHeadingMatch = afterHeading.match(/\n#{1,6}\s+/);
  const section = nextHeadingMatch
    ? afterHeading.slice(0, nextHeadingMatch.index)
    : afterHeading;
  return section.trim();
}

function parseDateField(content, dateLabels) {
  let match = null;
  for (const label of dateLabels) {
    const escaped = escapeRegExp(label);
    match =
      content.match(
        new RegExp(`^\\s*(?:[-*]\\s+)?\\*\\*${escaped}:\\*\\*\\s*(.+?)\\s*$`, 'im'),
      ) ??
      content.match(
        new RegExp(`^\\s*(?:[-*]\\s+)?${escaped}:\\s*(.+?)\\s*$`, 'im'),
      );
    if (match) break;
  }
  if (!match) {
    return { raw: '', display: '', sortMs: Number.NEGATIVE_INFINITY };
  }
  const raw = match[1].replace(/^`+|`+$/g, '').trim();
  const isoDateMatch = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  const display = isoDateMatch ? isoDateMatch[1] : raw;
  const parseable = raw.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/, '$1T$2');
  const parsed = Date.parse(parseable);
  const sortMs = Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
  return { raw, display, sortMs };
}

function parseCommitField(content, fileName) {
  const fallbackShort = path.basename(fileName, '.md').toLowerCase();
  const lineMatch =
    content.match(/^\s*(?:[-*]\s+)?\*\*Commit:\*\*\s*(.+?)\s*$/im) ??
    content.match(/^\s*(?:[-*]\s+)?Commit:\s*(.+?)\s*$/im);

  if (!lineMatch) {
    return { commit: fallbackShort, shortCommit: fallbackShort.slice(0, 7) };
  }

  const value = lineMatch[1];
  const fullMatch = value.match(/`?([0-9a-f]{40})`?/i);
  const parenMatch = value.match(/\(`?([0-9a-f]{7,12})`?\)/i);
  const anyTokenMatch = value.match(/`?([0-9a-f]{7,40})`?/i);

  const commit = (
    fullMatch?.[1] ||
    anyTokenMatch?.[1] ||
    fallbackShort
  ).toLowerCase();
  const shortCommit = (
    parenMatch?.[1] ||
    (commit.length > 10 ? commit.slice(0, 7) : commit)
  ).toLowerCase();

  return { commit, shortCommit };
}

function parseChangelogMarkdown(rawText, fileName, locale = 'en') {
  const cfg = LOCALE_CONFIG[locale] || LOCALE_CONFIG.en;
  const content = normalizeNewlines(rawText);
  const { commit, shortCommit } = parseCommitField(content, fileName);
  const date = parseDateField(content, cfg.dateLabels);
  const shortSummary = parseSection(content, cfg.shortSummaryHeadings);
  const summary = parseSection(content, cfg.summaryHeadings);

  return {
    fileName,
    commit,
    shortCommit,
    date: date.display,
    dateRaw: date.raw,
    dateSortMs: date.sortMs,
    shortSummary: shortSummary || summary.split(/\n\s*\n/)[0] || '',
    summary: summary || shortSummary || '',
  };
}

function parseReadmeOrder(readmePath) {
  const order = new Map();
  if (!fs.existsSync(readmePath)) {
    return order;
  }
  const content = normalizeNewlines(fs.readFileSync(readmePath, 'utf8'));
  const linkRegex = /\]\(([^)\s]+\.md)\)/gi;
  let match;
  while ((match = linkRegex.exec(content)) !== null) {
    const base = path.basename(match[1]);
    if (README_FILENAME_REGEX.test(base)) continue;
    if (!order.has(base)) {
      order.set(base, order.size);
    }
  }
  return order;
}

function getGitAddedTimestamp(repoDir, relPath) {
  try {
    const out = runGit(
      ['log', '--diff-filter=A', '--follow', '--format=%ct', '-n', '1', '--', relPath],
      repoDir,
    );
    if (!out) return Number.POSITIVE_INFINITY;
    const parsed = Number.parseInt(out, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function resolveRemoteDefaultBranch(repoDir) {
  try {
    const ref = runGit(['symbolic-ref', '--quiet', 'refs/remotes/origin/HEAD'], repoDir);
    const m = ref.match(/^refs\/remotes\/origin\/(.+)$/);
    if (m) return m[1];
  } catch {
    // Try setting remote HEAD automatically
    try {
      runGit(['remote', 'set-head', 'origin', '-a'], repoDir);
      const ref = runGit(['symbolic-ref', '--quiet', 'refs/remotes/origin/HEAD'], repoDir);
      const m = ref.match(/^refs\/remotes\/origin\/(.+)$/);
      if (m) return m[1];
    } catch {
      // Fall back to probing common branch names
    }
  }

  for (const candidate of ['master', 'main']) {
    try {
      runGit(['rev-parse', '--verify', `refs/remotes/origin/${candidate}`], repoDir);
      return candidate;
    } catch {
      // Try next
    }
  }
  return 'master';
}

function readRepoSourceMeta(repoDir, repositoryUrl) {
  let commit = '';
  let shortCommit = '';
  let branch = '';
  try {
    commit = runGit(['rev-parse', 'HEAD'], repoDir);
    shortCommit = commit.slice(0, 7);
  } catch {
    // Not a git repo
  }
  try {
    branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD'], repoDir);
    if (branch === 'HEAD') branch = '';
  } catch {
    // Ignore
  }
  return {
    repository: repositoryUrl,
    branch: branch || 'master',
    commit: commit || null,
    shortCommit: shortCommit || null,
  };
}

function isValidChangelogDir(dir) {
  if (!dir || !fs.existsSync(dir)) return false;
  return (
    fs.existsSync(path.join(dir, 'en')) ||
    fs.existsSync(path.join(dir, 'de'))
  );
}

function syncChangelogRepo({
  repoUrl = process.env.ANDROID_CHANGELOG_REPO_URL || DEFAULT_REPO_URL,
  cacheDir = CACHE_DIR,
  sourceOverride = process.env.ANDROID_CHANGELOG_DIR || '',
  offline = process.env.ANDROID_CHANGELOG_OFFLINE === '1',
} = {}) {
  if (sourceOverride) {
    const resolved = path.resolve(sourceOverride);
    if (!isValidChangelogDir(resolved)) {
      throw new Error(`Changelog source directory does not contain en/ or de/: ${resolved}`);
    }
    return {
      repoDir: resolved,
      source: readRepoSourceMeta(resolved, repoUrl),
      mode: 'local-override',
    };
  }

  if (!offline) {
    try {
      const gitDir = path.join(cacheDir, '.git');
      if (!fs.existsSync(gitDir)) {
        fs.mkdirSync(path.dirname(cacheDir), { recursive: true });
        if (fs.existsSync(cacheDir)) {
          fs.rmSync(cacheDir, { recursive: true, force: true });
        }
        runGit(['clone', '--quiet', repoUrl, cacheDir], ROOT);
        const branch = resolveRemoteDefaultBranch(cacheDir);
        runGit(['checkout', '--quiet', '--force', '-B', branch, `origin/${branch}`], cacheDir);
      } else {
        const currentUrl = (() => {
          try {
            return runGit(['remote', 'get-url', 'origin'], cacheDir);
          } catch {
            return '';
          }
        })();
        if (currentUrl !== repoUrl) {
          runGit(['remote', 'set-url', 'origin', repoUrl], cacheDir);
        }
        runGit(['fetch', '--quiet', '--prune', 'origin'], cacheDir);
        const branch = resolveRemoteDefaultBranch(cacheDir);
        runGit(['checkout', '--quiet', '--force', '-B', branch, `origin/${branch}`], cacheDir);
        runGit(['reset', '--quiet', '--hard', `origin/${branch}`], cacheDir);
        runGit(['clean', '--quiet', '-fd'], cacheDir);
      }

      if (isValidChangelogDir(cacheDir)) {
        return {
          repoDir: cacheDir,
          source: readRepoSourceMeta(cacheDir, repoUrl),
          mode: 'remote-pulled',
        };
      }
    } catch (err) {
      console.warn(
        `[sync-android-changelog] Failed to pull ${repoUrl} (${err.message}); trying local fallback...`,
      );
    }
  }

  if (isValidChangelogDir(cacheDir)) {
    return {
      repoDir: cacheDir,
      source: readRepoSourceMeta(cacheDir, repoUrl),
      mode: 'cache-fallback',
    };
  }

  if (isValidChangelogDir(SIBLING_CHANGELOG_DIR)) {
    return {
      repoDir: SIBLING_CHANGELOG_DIR,
      source: readRepoSourceMeta(SIBLING_CHANGELOG_DIR, repoUrl),
      mode: 'sibling-fallback',
    };
  }

  throw new Error(
    `Unable to obtain QuixPOS-Android-Changelog from ${repoUrl} and no local fallback found.`,
  );
}

function listMarkdownFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .filter((name) => name.toLowerCase().endsWith('.md') && !README_FILENAME_REGEX.test(name))
    .sort();
}

function loadEntriesFromRepo(repoDir) {
  const enDir = path.join(repoDir, 'en');
  const deDir = path.join(repoDir, 'de');
  const enFiles = listMarkdownFiles(enDir);
  const deFiles = listMarkdownFiles(deDir);

  const readmeOrderEn = parseReadmeOrder(path.join(repoDir, 'README.md'));
  const readmeOrderDe = parseReadmeOrder(path.join(repoDir, 'README.de.md'));

  const allFileNames = Array.from(new Set([...enFiles, ...deFiles])).sort();
  const hasGit = fs.existsSync(path.join(repoDir, '.git'));

  const rawEntries = [];
  for (const fileName of allFileNames) {
    const enPath = path.join(enDir, fileName);
    const dePath = path.join(deDir, fileName);
    const hasEn = fs.existsSync(enPath);
    const hasDe = fs.existsSync(dePath);

    const parsedEn = hasEn
      ? parseChangelogMarkdown(fs.readFileSync(enPath, 'utf8'), fileName, 'en')
      : null;
    const parsedDe = hasDe
      ? parseChangelogMarkdown(fs.readFileSync(dePath, 'utf8'), fileName, 'de')
      : null;

    const primary = parsedEn || parsedDe;
    if (!primary || (!primary.shortSummary && !primary.summary)) {
      continue;
    }

    const commit = (
      (parsedEn?.commit && parsedEn.commit.length >= (parsedDe?.commit?.length || 0)
        ? parsedEn.commit
        : parsedDe?.commit) || primary.commit
    ).toLowerCase();
    const shortCommit = (parsedEn?.shortCommit || parsedDe?.shortCommit || commit.slice(0, 7)).toLowerCase();

    const date = parsedEn?.date || parsedDe?.date || '';
    const dateRaw = parsedEn?.dateRaw || parsedDe?.dateRaw || '';
    const dateSortMs = Number.isFinite(parsedEn?.dateSortMs)
      ? parsedEn.dateSortMs
      : parsedDe?.dateSortMs ?? Number.NEGATIVE_INFINITY;

    const readmeOrder = readmeOrderEn.has(fileName)
      ? readmeOrderEn.get(fileName)
      : readmeOrderDe.has(fileName)
        ? readmeOrderDe.get(fileName)
        : Number.POSITIVE_INFINITY;

    const gitRelPath = hasEn ? `en/${fileName}` : `de/${fileName}`;
    const gitAddedTs = hasGit ? getGitAddedTimestamp(repoDir, gitRelPath) : 0;

    rawEntries.push({
      fileName,
      commit,
      shortCommit,
      date,
      dateRaw,
      dateSortMs,
      readmeOrder,
      gitAddedTs,
      en: parsedEn
        ? {
            shortSummary: parsedEn.shortSummary,
            summary: parsedEn.summary,
            file: `en/${fileName}`,
          }
        : null,
      de: parsedDe
        ? {
            shortSummary: parsedDe.shortSummary,
            summary: parsedDe.summary,
            file: `de/${fileName}`,
          }
        : null,
    });
  }

  rawEntries.sort((a, b) => {
    if (a.dateSortMs !== b.dateSortMs) {
      return b.dateSortMs - a.dateSortMs;
    }
    if (a.dateRaw !== b.dateRaw) {
      return b.dateRaw.localeCompare(a.dateRaw);
    }
    if (a.readmeOrder !== b.readmeOrder) {
      return a.readmeOrder - b.readmeOrder;
    }
    if (a.gitAddedTs !== b.gitAddedTs) {
      return b.gitAddedTs - a.gitAddedTs;
    }
    return b.shortCommit.localeCompare(a.shortCommit);
  });

  const total = rawEntries.length;
  const entries = rawEntries.map((item, idx) => ({
    index: idx,
    seq: total - idx,
    commit: item.commit,
    shortCommit: item.shortCommit,
    date: item.date,
    committedAt: null,
    committedAtUnix: null,
    buildStamp: null,
    en: item.en,
    de: item.de,
  }));

  const commitIndex = {};
  for (const entry of entries) {
    commitIndex[entry.shortCommit] = entry.index;
  }

  return { entries, commitIndex };
}

function findPos420Repo(explicitDir = process.env.POS420_REPO_DIR) {
  const candidates = [explicitDir, path.resolve(ROOT, '../Pos420')].filter(Boolean);
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (fs.existsSync(path.join(resolved, '.git'))) {
      return resolved;
    }
  }
  return null;
}

/**
 * Optionally enriches entries with exact commit timestamps / `buildStamp`
 * (`yymmddHHMM` in Europe/Berlin) and computes `commitAliases` mapping
 * non-changelog commits in Pos420 to the index of their newest ancestor
 * changelog entry. Never modifies the Pos420 repository.
 */
function enrichWithPosRepo(entries, commitIndex, posRepoDir) {
  const commitAliases = {};
  if (!posRepoDir || !fs.existsSync(path.join(posRepoDir, '.git'))) {
    return { commitAliases, enrichedCount: 0, posRepoUsed: false };
  }

  let logOutput = '';
  try {
    logOutput = runGit(
      ['log', '--topo-order', '--reverse', '--format=%H\x1f%P\x1f%ct\x1f%cI', 'HEAD'],
      posRepoDir,
    );
  } catch (err) {
    console.warn(`[sync-android-changelog] Skipping Pos420 enrichment (${err.message})`);
    return { commitAliases, enrichedCount: 0, posRepoUsed: false };
  }

  const fullToEntryIdx = new Map();
  const shortToEntryIdx = new Map();
  for (const entry of entries) {
    if (entry.commit.length === 40) {
      fullToEntryIdx.set(entry.commit, entry.index);
    }
    shortToEntryIdx.set(entry.shortCommit, entry.index);
  }

  const totalEntries = entries.length;
  const bestIdxByFull = new Map();
  const commitMeta = [];
  let enrichedCount = 0;

  for (const line of logOutput.split('\n')) {
    if (!line.trim()) continue;
    const [fullRaw, parentsRaw, unixRaw, isoRaw] = line.split('\x1f');
    const full = (fullRaw || '').trim().toLowerCase();
    if (!/^[0-9a-f]{40}$/.test(full)) continue;
    const short7 = full.slice(0, 7);
    const parents = (parentsRaw || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p.toLowerCase());
    const unix = Number.parseInt(unixRaw, 10);
    const iso = (isoRaw || '').trim();

    let directIdx = fullToEntryIdx.has(full) ? fullToEntryIdx.get(full) : undefined;
    if (directIdx === undefined && shortToEntryIdx.has(short7)) {
      const candidateEntry = entries[shortToEntryIdx.get(short7)];
      if (candidateEntry && (candidateEntry.commit.length < 40 || candidateEntry.commit === full)) {
        directIdx = candidateEntry.index;
      }
    }

    if (directIdx !== undefined) {
      const entry = entries[directIdx];
      if (Number.isFinite(unix)) {
        entry.committedAt = iso || new Date(unix * 1000).toISOString();
        entry.committedAtUnix = unix;
        entry.buildStamp = formatBuildStampFromUnix(unix);
        enrichedCount += 1;
      }
    }

    let bestIdx = directIdx !== undefined ? directIdx : totalEntries;
    for (const parent of parents) {
      if (bestIdxByFull.has(parent)) {
        const parentBest = bestIdxByFull.get(parent);
        if (parentBest < bestIdx) {
          bestIdx = parentBest;
        }
      }
    }
    bestIdxByFull.set(full, bestIdx);
    commitMeta.push({ full, short7, directIdx, bestIdx });
  }

  // Record non-changelog commits from the oldest matched changelog commit onward.
  const seenShort = new Set(Object.keys(commitIndex));
  for (let i = commitMeta.length - 1; i >= 0; i -= 1) {
    const item = commitMeta[i];
    if (item.directIdx !== undefined) continue;
    if (item.bestIdx >= totalEntries) continue;
    if (seenShort.has(item.short7)) continue;
    seenShort.add(item.short7);
    commitAliases[item.short7] = item.bestIdx;
  }

  return { commitAliases, enrichedCount, posRepoUsed: true };
}

/**
 * Parse a buildId or commit reference into its components.
 * Supports:
 *   - `<yymmddHHMM>-<sha>` (e.g. `2612220216-f325554`)
 *   - `dev-<sha>`
 *   - bare `<sha>` (7..40 hex chars)
 *   - bare `<yymmddHHMM>` build stamp
 *   - `YYYY-MM-DD` date
 */
function parseBuildId(rawValue) {
  const raw = String(rawValue ?? '').trim();
  if (!raw) {
    return { raw: '', stamp: '', date: '', sha: '' };
  }

  let stamp = '';
  let date = '';
  let sha = '';

  const stampMatch = /^(\d{10})(?:$|-)/.exec(raw);
  if (stampMatch) {
    stamp = stampMatch[1];
    date = `20${stamp.slice(0, 2)}-${stamp.slice(2, 4)}-${stamp.slice(4, 6)}`;
  } else {
    const dateMatch = /^(\d{4}-\d{2}-\d{2})$/.exec(raw);
    if (dateMatch) {
      date = dateMatch[1];
    }
  }

  const shaMatch = /(?:^|-)([0-9a-f]{7,40})$/i.exec(raw);
  if (shaMatch) {
    sha = shaMatch[1].toLowerCase();
  }

  return { raw, stamp, date, sha };
}

function lookupShaInMap(map, sha) {
  if (!map || !sha) return undefined;
  if (Object.prototype.hasOwnProperty.call(map, sha)) {
    return map[sha];
  }
  const short7 = sha.slice(0, 7);
  if (Object.prototype.hasOwnProperty.call(map, short7)) {
    return map[short7];
  }
  for (const [key, value] of Object.entries(map)) {
    if (key.startsWith(sha) || sha.startsWith(key)) {
      return value;
    }
  }
  return undefined;
}

/**
 * Resolve a buildId, commit SHA, or channel name (`release`/`candidate`/`snapshot`)
 * to an entry boundary index `I` in `index.entries` (0 = newest, `entries.length` = older than all entries).
 *
 * Invariant: all entries with `entry.index >= I` are included in this build;
 * all entries with `entry.index < I` are newer than this build.
 */
function resolveBuildIdPosition(index, buildIdOrChannel) {
  const entries = Array.isArray(index?.entries) ? index.entries : [];
  const total = entries.length;
  const raw = String(buildIdOrChannel ?? '').trim();
  if (!raw || total === 0) {
    return {
      input: raw,
      entryIndex: total,
      resolvedCommit: null,
      resolution: 'empty',
    };
  }

  // Channel shortcut (`release` | `candidate` | `snapshot`)
  const lower = raw.toLowerCase();
  if (index?.channels && Object.prototype.hasOwnProperty.call(index.channels, lower)) {
    const ch = index.channels[lower];
    if (ch && Number.isInteger(ch.entryIndex) && ch.entryIndex >= 0 && ch.entryIndex <= total) {
      return {
        input: raw,
        entryIndex: ch.entryIndex,
        resolvedCommit: entries[ch.entryIndex]?.shortCommit ?? null,
        resolution: `channel:${ch.resolution || 'resolved'}`,
        channel: lower,
        buildId: ch.buildId || '',
      };
    }
    if (ch?.buildId) {
      return resolveBuildIdPosition(index, ch.buildId);
    }
  }

  const parsed = parseBuildId(raw);

  // 1. Exact changelog commit match
  if (parsed.sha) {
    const exactIdx = lookupShaInMap(index.commitIndex, parsed.sha);
    if (Number.isInteger(exactIdx) && exactIdx >= 0 && exactIdx < total) {
      // If full SHA provided, verify prefix consistency against the entry's full commit
      const entry = entries[exactIdx];
      if (
        !entry ||
        entry.commit.startsWith(parsed.sha) ||
        parsed.sha.startsWith(entry.commit) ||
        entry.shortCommit === parsed.sha.slice(0, 7)
      ) {
        return {
          input: raw,
          entryIndex: exactIdx,
          resolvedCommit: entry.shortCommit,
          resolution: 'exact',
        };
      }
    }

    // Also scan full commits in case shortCommit length differs
    for (const entry of entries) {
      if (
        entry.commit === parsed.sha ||
        entry.commit.startsWith(parsed.sha) ||
        parsed.sha.startsWith(entry.commit)
      ) {
        return {
          input: raw,
          entryIndex: entry.index,
          resolvedCommit: entry.shortCommit,
          resolution: 'exact',
        };
      }
    }

    // 2. Ancestor alias match (non-changelog commit mapped to newest ancestor entry)
    const aliasIdx = lookupShaInMap(index.commitAliases, parsed.sha);
    if (Number.isInteger(aliasIdx) && aliasIdx >= 0 && aliasIdx <= total) {
      return {
        input: raw,
        entryIndex: aliasIdx,
        resolvedCommit: entries[aliasIdx]?.shortCommit ?? null,
        resolution: aliasIdx === total ? 'before-oldest' : 'ancestor',
      };
    }
  }

  // 3. Unified build-stamp / date fallback (never lets a coarser date match override a newer known buildStamp)
  if (parsed.stamp || parsed.date) {
    for (const entry of entries) {
      if (parsed.stamp && typeof entry.buildStamp === 'string' && entry.buildStamp.length === 10) {
        if (entry.buildStamp <= parsed.stamp) {
          return {
            input: raw,
            entryIndex: entry.index,
            resolvedCommit: entry.shortCommit,
            resolution: 'stamp',
          };
        }
        continue;
      }
      if (parsed.date && entry.date && entry.date <= parsed.date) {
        return {
          input: raw,
          entryIndex: entry.index,
          resolvedCommit: entry.shortCommit,
          resolution: 'date',
        };
      }
    }
    return {
      input: raw,
      entryIndex: total,
      resolvedCommit: null,
      resolution: 'before-oldest',
    };
  }

  return {
    input: raw,
    entryIndex: null,
    resolvedCommit: null,
    resolution: 'unresolved',
  };
}

/**
 * Select all changelog entries gained when updating from `fromBuildId`
 * (exclusive) to `toBuildId` (inclusive), returned newest-first.
 */
function selectEntriesBetweenBuildIds(index, fromBuildId, toBuildId) {
  const entries = Array.isArray(index?.entries) ? index.entries : [];
  const total = entries.length;

  const from = fromBuildId
    ? resolveBuildIdPosition(index, fromBuildId)
    : { input: '', entryIndex: total, resolvedCommit: null, resolution: 'start' };
  const to = toBuildId
    ? resolveBuildIdPosition(index, toBuildId)
    : { input: '', entryIndex: 0, resolvedCommit: entries[0]?.shortCommit ?? null, resolution: 'latest' };

  const fromIdx = Number.isInteger(from.entryIndex) ? from.entryIndex : total;
  const toIdx = Number.isInteger(to.entryIndex) ? to.entryIndex : 0;

  if (fromIdx > toIdx) {
    return {
      status: 'update-available',
      from,
      to,
      entries: entries.slice(toIdx, fromIdx),
    };
  }
  if (fromIdx === toIdx) {
    return {
      status: 'up-to-date',
      from,
      to,
      entries: [],
    };
  }
  return {
    status: 'ahead-of-target',
    from,
    to,
    entries: [],
    aheadEntries: entries.slice(fromIdx, toIdx),
  };
}

function normalizeChannelManifest(channel, data) {
  if (!data || typeof data !== 'object') return null;
  const file = typeof data.file === 'string' ? data.file.trim() : '';
  const buildId = typeof data.buildId === 'string' ? data.buildId.trim() : '';
  if (!file && !buildId) return null;

  const builtAt = typeof data.builtAt === 'string' ? data.builtAt.trim() : '';
  const rawUrl =
    typeof data.url === 'string' && data.url.trim()
      ? data.url.trim()
      : file
        ? `/${channel}/${file}`
        : '';
  const url = rawUrl ? new URL(rawUrl, MANIFEST_ORIGIN).href : '';
  const parsed = parseBuildId(buildId || builtAt);

  return {
    channel,
    buildId,
    builtAt: builtAt || parsed.stamp || '',
    commit: parsed.sha ? parsed.sha.slice(0, 7) : '',
    file,
    url,
    arch: typeof data.arch === 'string' ? data.arch.trim() : '',
    versionCode:
      typeof data.versionCode === 'number' && Number.isFinite(data.versionCode)
        ? data.versionCode
        : null,
    dbVersion:
      typeof data.dbVersion === 'number' && Number.isFinite(data.dbVersion)
        ? data.dbVersion
        : null,
    publishedAt: typeof data.publishedAt === 'string' ? data.publishedAt.trim() : '',
  };
}

async function fetchOneChannelManifest(channel, { offline = false } = {}) {
  const remoteUrl = `${MANIFEST_ORIGIN}/${channel}/android-apk.json`;
  if (!offline && typeof fetch === 'function') {
    try {
      const res = await fetch(remoteUrl, {
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const normalized = normalizeChannelManifest(channel, await res.json());
        if (normalized) {
          return { manifest: normalized, source: remoteUrl };
        }
      }
    } catch {
      // Fall back to local manifest below
    }
  }

  const localPath = path.join(LOCAL_MANIFEST_ROOT, channel, 'android-apk.json');
  if (fs.existsSync(localPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(localPath, 'utf8'));
      const normalized = normalizeChannelManifest(channel, data);
      if (normalized) {
        return { manifest: normalized, source: localPath };
      }
    } catch {
      // Ignore malformed local manifest
    }
  }

  return { manifest: null, source: null };
}

async function loadChannels(indexSkeleton, { offline = false } = {}) {
  const results = await Promise.all(
    CHANNELS.map(async (channel) => {
      const { manifest, source } = await fetchOneChannelManifest(channel, { offline });
      if (!manifest) return [channel, null, null];
      const pos = resolveBuildIdPosition(indexSkeleton, manifest.buildId || manifest.builtAt);
      return [
        channel,
        {
          ...manifest,
          resolvedCommit: pos.resolvedCommit,
          entryIndex: pos.entryIndex,
          resolution: pos.resolution,
        },
        source,
      ];
    }),
  );

  const channels = {};
  const sources = {};
  for (const [channel, info, source] of results) {
    if (info) {
      channels[channel] = info;
      sources[channel] = source;
    }
  }
  return { channels, sources };
}

function renderViewerHtml() {
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QuixPOS Android Änderungsprotokoll (Changelog)</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --accent: #2563eb;
      --accent-soft: #eff6ff;
      --success: #15803d;
      --success-soft: #f0fdf4;
      --code-bg: #f1f5f9;
      --shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0b1120;
        --surface: #111827;
        --border: #1f2937;
        --text: #f1f5f9;
        --muted: #94a3b8;
        --accent: #60a5fa;
        --accent-soft: rgba(96, 165, 250, 0.12);
        --success: #4ade80;
        --success-soft: rgba(74, 222, 128, 0.12);
        --code-bg: #1e293b;
        --shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    .container {
      max-width: 880px;
      margin: 0 auto;
      padding: 2rem 1.25rem 4rem;
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.25rem;
    }
    .header h1 {
      margin: 0;
      font-size: 1.45rem;
      letter-spacing: -0.01em;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .lang-switch {
      display: inline-flex;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      background: var(--surface);
    }
    .lang-switch button {
      border: 0;
      background: transparent;
      color: var(--muted);
      padding: 0.35rem 0.7rem;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }
    .lang-switch button.active {
      background: var(--accent);
      color: #ffffff;
    }
    .json-link {
      font-size: 0.82rem;
      color: var(--muted);
      text-decoration: none;
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 0.35rem 0.65rem;
      border-radius: 8px;
    }
    .json-link:hover {
      color: var(--accent);
      border-color: var(--accent);
    }
    .channels {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .channel-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 0.3rem 0.75rem;
      font-size: 0.82rem;
      color: var(--text);
      cursor: pointer;
    }
    .channel-pill:hover {
      border-color: var(--accent);
    }
    .channel-pill strong {
      text-transform: capitalize;
    }
    .channel-pill code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: var(--accent);
      font-size: 0.82rem;
    }
    .controls {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1rem;
      box-shadow: var(--shadow);
      margin-bottom: 1.25rem;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 0.75rem;
      align-items: end;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }
    label {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    input {
      width: 100%;
      padding: 0.5rem 0.65rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font: inherit;
      font-size: 0.88rem;
    }
    input:focus {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }
    .status-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
      font-size: 0.88rem;
      color: var(--muted);
    }
    .clear-btn {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
      border-radius: 6px;
      padding: 0.2rem 0.55rem;
      font: inherit;
      font-size: 0.8rem;
      cursor: pointer;
    }
    .clear-btn:hover {
      color: var(--text);
      border-color: var(--accent);
    }
    .timeline {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
    }
    .entry {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.1rem 1.25rem;
      box-shadow: var(--shadow);
    }
    .entry-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 0.5rem;
      padding-bottom: 0.6rem;
      margin-bottom: 0.7rem;
      border-bottom: 1px solid var(--border);
    }
    .entry-title {
      font-weight: 650;
      font-size: 1rem;
    }
    .entry-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.45rem;
      font-size: 0.8rem;
      color: var(--muted);
    }
    .badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      background: var(--accent-soft);
      color: var(--accent);
      padding: 0.14rem 0.5rem;
      border-radius: 999px;
    }
    .channel-tag {
      font-size: 0.74rem;
      font-weight: 600;
      text-transform: uppercase;
      background: var(--success-soft);
      color: var(--success);
      padding: 0.14rem 0.5rem;
      border-radius: 999px;
    }
    .raw-link {
      color: var(--muted);
      text-decoration: none;
    }
    .raw-link:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .entry-body > :first-child { margin-top: 0; }
    .entry-body > :last-child { margin-bottom: 0; }
    .entry-body p { margin: 0.45rem 0; }
    .entry-body ul, .entry-body ol {
      margin: 0.4rem 0;
      padding-left: 1.35rem;
    }
    .entry-body li { margin: 0.25rem 0; }
    .entry-body code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.88em;
      background: var(--code-bg);
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
    }
    .empty, .error {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      color: var(--muted);
    }
    .error {
      border-color: #ef4444;
      color: #ef4444;
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <h1 id="pageTitle">QuixPOS Android Änderungsprotokoll</h1>
      <div class="header-actions">
        <a class="json-link" href="index.json" target="_blank" rel="noopener">index.json</a>
        <div class="lang-switch" role="group" aria-label="Language">
          <button type="button" id="langDe" data-lang="de">DE</button>
          <button type="button" id="langEn" data-lang="en">EN</button>
        </div>
      </div>
    </header>

    <div id="channelsBar" class="channels" hidden></div>

    <section class="controls" aria-label="Filter">
      <div class="field">
        <label id="fromLabel" for="fromInput">Installierte Build-ID / Commit</label>
        <input id="fromInput" list="buildList" placeholder="z. B. 2612140250-726b5cc oder release">
      </div>
      <div class="field">
        <label id="toLabel" for="toInput">Ziel Build-ID / Kanal</label>
        <input id="toInput" list="buildList" placeholder="z. B. candidate oder f325554">
      </div>
      <div class="field">
        <label id="searchLabel" for="searchInput">Suche</label>
        <input id="searchInput" type="search" placeholder="Stichwort suchen …">
      </div>
      <datalist id="buildList"></datalist>
    </section>

    <div class="status-bar">
      <span id="countText">Lade Einträge …</span>
      <span id="rangeText"></span>
    </div>

    <main id="timeline" class="timeline"></main>
  </div>

  <script>
    const COPY = {
      de: {
        title: 'QuixPOS Android Änderungsprotokoll',
        fromLabel: 'Von Build-ID / Commit (exkl.)',
        toLabel: 'Bis Build-ID / Kanal (inkl.)',
        searchLabel: 'Suche',
        fromPlaceholder: 'z. B. 2612140250-726b5cc oder release',
        toPlaceholder: 'z. B. candidate oder f325554',
        searchPlaceholder: 'Stichwort suchen …',
        loading: 'Lade Einträge …',
        entrySingular: 'Eintrag',
        entryPlural: 'Einträge',
        ofTotal: (n, total) => \`\${n} von \${total} Einträgen\`,
        upToDate: 'Keine neueren Einträge zwischen den ausgewählten Builds (aktuell).',
        ahead: 'Die installierte Build-ID ist neuer als der ausgewählte Ziel-Build.',
        empty: 'Keine Einträge für die aktuelle Auswahl gefunden.',
        reset: 'Filter zurücksetzen',
        range: (a, b) => \`Bereich: \${a} → \${b}\`,
        start: 'Anfang',
        latest: 'Aktuellster Stand',
        loadError: 'index.json konnte nicht geladen werden.',
      },
      en: {
        title: 'QuixPOS Android Changelog',
        fromLabel: 'From Build ID / Commit (excl.)',
        toLabel: 'To Build ID / Channel (incl.)',
        searchLabel: 'Search',
        fromPlaceholder: 'e.g. 2612140250-726b5cc or release',
        toPlaceholder: 'e.g. candidate or f325554',
        searchPlaceholder: 'Filter entries …',
        loading: 'Loading entries …',
        entrySingular: 'entry',
        entryPlural: 'entries',
        ofTotal: (n, total) => \`\${n} of \${total} entries\`,
        upToDate: 'No newer changelog entries between these builds (up to date).',
        ahead: 'The installed build ID is ahead of the selected target build.',
        empty: 'No changelog entries match the current filter.',
        reset: 'Reset filter',
        range: (a, b) => \`Range: \${a} → \${b}\`,
        start: 'Beginning',
        latest: 'Latest',
        loadError: 'Failed to load index.json.',
      },
    };

    const els = {
      pageTitle: document.getElementById('pageTitle'),
      fromLabel: document.getElementById('fromLabel'),
      toLabel: document.getElementById('toLabel'),
      searchLabel: document.getElementById('searchLabel'),
      fromInput: document.getElementById('fromInput'),
      toInput: document.getElementById('toInput'),
      searchInput: document.getElementById('searchInput'),
      buildList: document.getElementById('buildList'),
      channelsBar: document.getElementById('channelsBar'),
      countText: document.getElementById('countText'),
      rangeText: document.getElementById('rangeText'),
      timeline: document.getElementById('timeline'),
      langDe: document.getElementById('langDe'),
      langEn: document.getElementById('langEn'),
    };

    let indexData = null;
    let activeLang = 'de';

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderInline(text) {
      let s = escapeHtml(text);
      s = s.replace(/\\[([^\\]]+)\\]\\((https?:\\/\\/[^)\\s]+)\\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
      s = s.replace(/\`([^\`]+)\`/g, '<code>$1</code>');
      s = s.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
      s = s.replace(/\\*([^*]+)\\*/g, '<em>$1</em>');
      return s;
    }

    function renderMarkdown(md) {
      const lines = String(md || '').replace(/\\r\\n/g, '\\n').split('\\n');
      const out = [];
      let inUl = false;
      let inOl = false;
      const closeLists = () => {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (inOl) { out.push('</ol>'); inOl = false; }
      };
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) {
          closeLists();
          continue;
        }
        const heading = line.match(/^(#{1,4})\\s+(.*)$/);
        if (heading) {
          closeLists();
          const lvl = Math.min(heading[1].length + 1, 4);
          out.push(\`<h\${lvl}>\${renderInline(heading[2])}</h\${lvl}>\`);
          continue;
        }
        const ul = line.match(/^[-*•]\\s+(.*)$/);
        if (ul) {
          if (inOl) { out.push('</ol>'); inOl = false; }
          if (!inUl) { out.push('<ul>'); inUl = true; }
          out.push(\`<li>\${renderInline(ul[1])}</li>\`);
          continue;
        }
        const ol = line.match(/^\\d+\\.\\s+(.*)$/);
        if (ol) {
          if (inUl) { out.push('</ul>'); inUl = false; }
          if (!inOl) { out.push('<ol>'); inOl = true; }
          out.push(\`<li>\${renderInline(ol[1])}</li>\`);
          continue;
        }
        closeLists();
        out.push(\`<p>\${renderInline(line)}</p>\`);
      }
      closeLists();
      return out.join('\\n');
    }

    function parseBuildId(rawValue) {
      const raw = String(rawValue ?? '').trim();
      if (!raw) return { raw: '', stamp: '', date: '', sha: '' };
      let stamp = '';
      let date = '';
      let sha = '';
      const stampMatch = /^(\\d{10})(?:$|-)/.exec(raw);
      if (stampMatch) {
        stamp = stampMatch[1];
        date = \`20\${stamp.slice(0, 2)}-\${stamp.slice(2, 4)}-\${stamp.slice(4, 6)}\`;
      } else {
        const dateMatch = /^(\\d{4}-\\d{2}-\\d{2})$/.exec(raw);
        if (dateMatch) date = dateMatch[1];
      }
      const shaMatch = /(?:^|-)([0-9a-f]{7,40})$/i.exec(raw);
      if (shaMatch) sha = shaMatch[1].toLowerCase();
      return { raw, stamp, date, sha };
    }

    function lookupShaInMap(map, sha) {
      if (!map || !sha) return undefined;
      if (Object.prototype.hasOwnProperty.call(map, sha)) return map[sha];
      const short7 = sha.slice(0, 7);
      if (Object.prototype.hasOwnProperty.call(map, short7)) return map[short7];
      for (const [k, v] of Object.entries(map)) {
        if (k.startsWith(sha) || sha.startsWith(k)) return v;
      }
      return undefined;
    }

    function resolvePosition(data, value) {
      const entries = data?.entries || [];
      const total = entries.length;
      const raw = String(value ?? '').trim();
      if (!raw || total === 0) return { entryIndex: null, resolution: 'empty' };

      const lower = raw.toLowerCase();
      if (data.channels && Object.prototype.hasOwnProperty.call(data.channels, lower)) {
        const ch = data.channels[lower];
        if (ch && Number.isInteger(ch.entryIndex)) {
          return { entryIndex: ch.entryIndex, resolution: 'channel', label: \`\${lower} (\${ch.buildId || ch.commit})\` };
        }
      }

      const parsed = parseBuildId(raw);
      if (parsed.sha) {
        const exact = lookupShaInMap(data.commitIndex, parsed.sha);
        if (Number.isInteger(exact)) return { entryIndex: exact, resolution: 'exact', label: raw };
        for (const e of entries) {
          if (e.commit === parsed.sha || e.commit.startsWith(parsed.sha) || parsed.sha.startsWith(e.commit)) {
            return { entryIndex: e.index, resolution: 'exact', label: raw };
          }
        }
        const alias = lookupShaInMap(data.commitAliases, parsed.sha);
        if (Number.isInteger(alias)) return { entryIndex: alias, resolution: 'ancestor', label: raw };
      }

      if (parsed.stamp || parsed.date) {
        for (const e of entries) {
          if (parsed.stamp && typeof e.buildStamp === 'string' && e.buildStamp.length === 10) {
            if (e.buildStamp <= parsed.stamp) {
              return { entryIndex: e.index, resolution: 'stamp', label: raw };
            }
            continue;
          }
          if (parsed.date && e.date && e.date <= parsed.date) {
            return { entryIndex: e.index, resolution: 'date', label: raw };
          }
        }
        return { entryIndex: total, resolution: 'before-oldest', label: raw };
      }

      return { entryIndex: null, resolution: 'unresolved', label: raw };
    }

    function renderDatalist() {
      if (!indexData) return;
      const options = [];
      for (const ch of ['release', 'candidate', 'snapshot']) {
        const info = indexData?.channels?.[ch];
        if (info?.buildId) {
          options.push(\`<option value="\${escapeHtml(ch)}">\${escapeHtml(ch)} (\${escapeHtml(info.buildId)})</option>\`);
          options.push(\`<option value="\${escapeHtml(info.buildId)}">\${escapeHtml(ch)} build</option>\`);
        }
      }
      for (const e of indexData.entries || []) {
        const loc = e[activeLang] || e.en || e.de || {};
        const label = \`\${e.date} — \${loc.shortSummary || ''}\`;
        options.push(\`<option value="\${escapeHtml(e.shortCommit)}">\${escapeHtml(label)}</option>\`);
      }
      els.buildList.innerHTML = options.join('');
    }

    function applyLanguageUi() {
      const t = COPY[activeLang] || COPY.de;
      document.documentElement.lang = activeLang;
      document.title = t.title;
      els.pageTitle.textContent = t.title;
      els.fromLabel.textContent = t.fromLabel;
      els.toLabel.textContent = t.toLabel;
      els.searchLabel.textContent = t.searchLabel;
      els.fromInput.placeholder = t.fromPlaceholder;
      els.toInput.placeholder = t.toPlaceholder;
      els.searchInput.placeholder = t.searchPlaceholder;
      els.langDe.classList.toggle('active', activeLang === 'de');
      els.langEn.classList.toggle('active', activeLang === 'en');
      renderDatalist();
    }

    function updateUrl() {
      const params = new URLSearchParams();
      if (els.fromInput.value.trim()) params.set('from', els.fromInput.value.trim());
      if (els.toInput.value.trim()) params.set('to', els.toInput.value.trim());
      if (els.searchInput.value.trim()) params.set('q', els.searchInput.value.trim());
      params.set('lang', activeLang);
      const qs = params.toString();
      history.replaceState(null, '', qs ? \`\${location.pathname}?\${qs}\` : location.pathname);
    }

    function renderChannels() {
      const channels = indexData?.channels || {};
      const keys = ['release', 'candidate', 'snapshot'].filter((k) => channels[k]);
      if (!keys.length) {
        els.channelsBar.hidden = true;
        return;
      }
      els.channelsBar.hidden = false;
      els.channelsBar.innerHTML = keys
        .map((ch) => {
          const info = channels[ch];
          const bid = escapeHtml(info.buildId || info.commit || '');
          return \`<button type="button" class="channel-pill" data-channel="\${ch}"><strong>\${ch}</strong><code>\${bid}</code></button>\`;
        })
        .join('');
      for (const btn of els.channelsBar.querySelectorAll('.channel-pill')) {
        btn.addEventListener('click', () => {
          const ch = btn.getAttribute('data-channel');
          els.toInput.value = ch;
          updateUrl();
          render();
        });
      }
    }

    function getChannelBadgesForEntry(entryIndex) {
      const channels = indexData?.channels || {};
      const out = [];
      for (const ch of ['release', 'candidate', 'snapshot']) {
        if (channels[ch] && channels[ch].entryIndex === entryIndex) {
          out.push(ch);
        }
      }
      return out;
    }

    function render() {
      if (!indexData) return;
      const t = COPY[activeLang] || COPY.de;
      const allEntries = indexData.entries || [];
      const total = allEntries.length;

      const fromRaw = els.fromInput.value.trim();
      const toRaw = els.toInput.value.trim();
      const query = els.searchInput.value.trim().toLowerCase();

      const fromPos = fromRaw ? resolvePosition(indexData, fromRaw) : { entryIndex: total, label: t.start };
      const toPos = toRaw ? resolvePosition(indexData, toRaw) : { entryIndex: 0, label: t.latest };

      const fromIdx = Number.isInteger(fromPos.entryIndex) ? fromPos.entryIndex : total;
      const toIdx = Number.isInteger(toPos.entryIndex) ? toPos.entryIndex : 0;

      let status = 'ok';
      let ranged = [];
      if (fromIdx > toIdx) {
        ranged = allEntries.slice(toIdx, fromIdx);
      } else if (fromIdx === toIdx && (fromRaw || toRaw)) {
        status = 'up-to-date';
      } else if (fromIdx < toIdx) {
        status = 'ahead';
      }

      const filtered = ranged.filter((entry) => {
        if (!query) return true;
        const loc = entry[activeLang] || entry.en || entry.de || {};
        const hay = \`\${entry.date} \${entry.shortCommit} \${entry.commit} \${loc.shortSummary || ''} \${loc.summary || ''}\`.toLowerCase();
        return hay.includes(query);
      });

      els.countText.textContent =
        filtered.length === total
          ? \`\${filtered.length} \${filtered.length === 1 ? t.entrySingular : t.entryPlural}\`
          : t.ofTotal(filtered.length, total);

      if (fromRaw || toRaw || query) {
        els.rangeText.innerHTML =
          \`<span>\${escapeHtml(t.range(fromPos.label || t.start, toPos.label || t.latest))}</span> \` +
          \`<button type="button" class="clear-btn" id="clearFilterBtn">\${escapeHtml(t.reset)}</button>\`;
        const clearBtn = document.getElementById('clearFilterBtn');
        if (clearBtn) {
          clearBtn.addEventListener('click', () => {
            els.fromInput.value = '';
            els.toInput.value = '';
            els.searchInput.value = '';
            updateUrl();
            render();
          });
        }
      } else {
        els.rangeText.textContent = '';
      }

      if (!filtered.length) {
        const msg =
          status === 'up-to-date'
            ? t.upToDate
            : status === 'ahead'
              ? t.ahead
              : t.empty;
        els.timeline.innerHTML = \`<div class="empty">\${escapeHtml(msg)}</div>\`;
        return;
      }

      els.timeline.innerHTML = filtered
        .map((entry) => {
          const loc = entry[activeLang] || entry.en || entry.de || {};
          const tags = getChannelBadgesForEntry(entry.index)
            .map((ch) => \`<span class="channel-tag">\${escapeHtml(ch)}</span>\`)
            .join('');
          const mdHref = loc.file ? encodeURI(loc.file) : '';
          return \`
            <article class="entry" id="c-\${escapeHtml(entry.shortCommit)}">
              <div class="entry-header">
                <div class="entry-title">\${escapeHtml(loc.shortSummary || entry.shortCommit)}</div>
                <div class="entry-meta">
                  \${tags}
                  <span>\${escapeHtml(entry.date || '')}</span>
                  <span class="badge" title="\${escapeHtml(entry.commit)}">\${escapeHtml(entry.shortCommit)}</span>
                  \${mdHref ? \`<a class="raw-link" href="\${mdHref}" target="_blank" rel="noopener">Markdown</a>\` : ''}
                </div>
              </div>
              <div class="entry-body">\${renderMarkdown(loc.summary || '')}</div>
            </article>
          \`;
        })
        .join('');
    }

    async function init() {
      const params = new URLSearchParams(location.search);
      const reqLang = (params.get('lang') || '').toLowerCase();
      if (reqLang === 'en' || reqLang === 'de') {
        activeLang = reqLang;
      } else if (navigator.language && !navigator.language.toLowerCase().startsWith('de')) {
        activeLang = 'en';
      }
      if (params.get('from')) els.fromInput.value = params.get('from');
      if (params.get('to')) {
        els.toInput.value = params.get('to');
      } else if (params.get('channel')) {
        els.toInput.value = params.get('channel');
      }
      if (params.get('q')) els.searchInput.value = params.get('q');

      applyLanguageUi();

      try {
        const res = await fetch('index.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        indexData = await res.json();
        renderDatalist();
        renderChannels();
        render();
      } catch (err) {
        const t = COPY[activeLang] || COPY.de;
        els.countText.textContent = '';
        els.timeline.innerHTML = \`
          <div class="error">
            <strong>\${escapeHtml(t.loadError)}</strong><br>
            \${escapeHtml(err.message)}
          </div>
        \`;
      }
    }

    for (const input of [els.fromInput, els.toInput, els.searchInput]) {
      input.addEventListener('input', () => {
        updateUrl();
        render();
      });
    }
    els.langDe.addEventListener('click', () => {
      activeLang = 'de';
      applyLanguageUi();
      updateUrl();
      render();
    });
    els.langEn.addEventListener('click', () => {
      activeLang = 'en';
      applyLanguageUi();
      updateUrl();
      render();
    });

    init();
  </script>
</body>
</html>
`;
}

function syncMarkdownSubdir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const srcFiles = listMarkdownFiles(srcDir);
  const expected = new Set(srcFiles);

  // Remove stale markdown files no longer present upstream
  for (const existing of fs.readdirSync(destDir, { withFileTypes: true })) {
    if (existing.isFile() && existing.name.endsWith('.md') && !expected.has(existing.name)) {
      fs.unlinkSync(path.join(destDir, existing.name));
    }
  }

  for (const fileName of srcFiles) {
    fs.copyFileSync(path.join(srcDir, fileName), path.join(destDir, fileName));
  }
  return srcFiles.length;
}

function writeChangelogBundle(targetDir, repoDir, indexJsonText, viewerHtml) {
  fs.mkdirSync(targetDir, { recursive: true });

  fs.writeFileSync(path.join(targetDir, 'index.json'), indexJsonText, 'utf8');
  fs.writeFileSync(path.join(targetDir, 'index.html'), viewerHtml, 'utf8');

  for (const readmeName of ['README.md', 'README.de.md']) {
    const src = path.join(repoDir, readmeName);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(targetDir, readmeName));
    }
  }

  const enCount = syncMarkdownSubdir(path.join(repoDir, 'en'), path.join(targetDir, 'en'));
  const deCount = syncMarkdownSubdir(path.join(repoDir, 'de'), path.join(targetDir, 'de'));

  return { enCount, deCount };
}

async function buildAndroidChangelogIndex({
  repoUrl,
  cacheDir,
  sourceOverride,
  offline = false,
  noPosRepo = false,
  posRepoDirOverride,
} = {}) {
  const { repoDir, source, mode } = syncChangelogRepo({
    repoUrl,
    cacheDir,
    sourceOverride,
    offline,
  });

  const { entries, commitIndex } = loadEntriesFromRepo(repoDir);
  const posRepoDir = noPosRepo ? null : findPos420Repo(posRepoDirOverride);
  const { commitAliases, enrichedCount, posRepoUsed } = enrichWithPosRepo(
    entries,
    commitIndex,
    posRepoDir,
  );

  const indexSkeleton = { entries, commitIndex, commitAliases };
  const { channels, sources: channelSources } = await loadChannels(indexSkeleton, {
    offline,
  });

  const indexData = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    source,
    locales: ['en', 'de'],
    order: 'newest-first',
    count: entries.length,
    channels,
    commitIndex,
    commitAliases,
    entries,
  };

  return {
    repoDir,
    mode,
    indexData,
    enrichedCount,
    posRepoUsed,
    channelSources,
  };
}

function parseCliArgs(argv) {
  const opts = {
    publicOnly: false,
    offline: process.env.ANDROID_CHANGELOG_OFFLINE === '1',
    noPosRepo: false,
    sourceOverride: process.env.ANDROID_CHANGELOG_DIR || '',
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--public-only') {
      opts.publicOnly = true;
    } else if (arg === '--offline') {
      opts.offline = true;
    } else if (arg === '--no-pos-repo') {
      opts.noPosRepo = true;
    } else if (arg === '--source' && argv[i + 1]) {
      opts.sourceOverride = argv[++i];
    }
  }
  return opts;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const { repoDir, mode, indexData, enrichedCount, posRepoUsed } =
    await buildAndroidChangelogIndex(opts);

  const indexJsonText = `${JSON.stringify(indexData, null, 2)}\n`;
  const viewerHtml = renderViewerHtml();

  const targets = [PUBLIC_OUT_DIR];
  if (!opts.publicOnly && fs.existsSync(DIST_DIR)) {
    targets.push(DIST_OUT_DIR);
  }

  for (const target of targets) {
    writeChangelogBundle(target, repoDir, indexJsonText, viewerHtml);
  }

  const sizeKb = (Buffer.byteLength(indexJsonText, 'utf8') / 1024).toFixed(1);
  const aliasCount = Object.keys(indexData.commitAliases).length;
  const channelSummary = CHANNELS.map((ch) => {
    const info = indexData.channels[ch];
    return info ? `${ch}=${info.buildId || info.commit}(idx:${info.entryIndex})` : `${ch}=n/a`;
  }).join(', ');

  console.log(
    `[sync-android-changelog] Synced ${indexData.count} entries (${sizeKb} KB, mode=${mode}, ` +
      `source=${indexData.source.shortCommit || 'local'}, ` +
      `pos420=${posRepoUsed ? `${enrichedCount} timestamps, ${aliasCount} aliases` : 'skipped'}, ` +
      `channels=[${channelSummary}]) -> ${targets.map((t) => path.relative(ROOT, t)).join(', ')}`,
  );
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[sync-android-changelog] Error:', err.message || err);
    process.exit(1);
  });
}

module.exports = {
  DEFAULT_REPO_URL,
  CHANNELS,
  formatBuildStampFromUnix,
  parseBuildId,
  parseChangelogMarkdown,
  parseReadmeOrder,
  loadEntriesFromRepo,
  enrichWithPosRepo,
  resolveBuildIdPosition,
  selectEntriesBetweenBuildIds,
  normalizeChannelManifest,
  renderViewerHtml,
  buildAndroidChangelogIndex,
  writeChangelogBundle,
};
