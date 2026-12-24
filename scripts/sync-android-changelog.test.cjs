'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  formatBuildStampFromUnix,
  parseBuildId,
  parseChangelogMarkdown,
  loadEntriesFromRepo,
  resolveBuildIdPosition,
  selectEntriesBetweenBuildIds,
  writeChangelogBundle,
  renderViewerHtml,
} = require('./sync-android-changelog.cjs');

function makeFixtureIndex() {
  const entries = [
    {
      index: 0,
      seq: 5,
      commit: 'f3255542754dee81ea485790e4bc25254acd2767',
      shortCommit: 'f325554',
      date: '2026-12-22',
      committedAt: '2026-12-22T02:16:24+01:00',
      committedAtUnix: 1797902184,
      buildStamp: '2612220216',
      en: { shortSummary: 'Category info dialog', summary: 'EN 0', file: 'en/f325554.md' },
      de: { shortSummary: 'Kategorieinformationen', summary: 'DE 0', file: 'de/f325554.md' },
    },
    {
      index: 1,
      seq: 4,
      commit: 'c9cc9758da25ab6cfddf711154cb2f91354079c7',
      shortCommit: 'c9cc975',
      date: '2026-12-15',
      committedAt: '2026-12-15T18:16:42+01:00',
      committedAtUnix: 1797358202,
      buildStamp: '2612151816',
      en: { shortSummary: 'Fix SumUp pending', summary: 'EN 1', file: 'en/c9cc975.md' },
      de: { shortSummary: 'SumUp bereinigen', summary: 'DE 1', file: 'de/c9cc975.md' },
    },
    {
      index: 2,
      seq: 3,
      commit: 'c741a56000000000000000000000000000000000',
      shortCommit: 'c741a56',
      date: '2026-12-14',
      committedAt: '2026-12-14T10:24:41+01:00',
      committedAtUnix: 1797240281,
      buildStamp: '2612141024',
      en: { shortSummary: 'Flush receipt sidebar', summary: 'EN 2', file: 'en/c741a56.md' },
      de: { shortSummary: 'Beleg-Seitenleiste', summary: 'DE 2', file: 'de/c741a56.md' },
    },
    {
      index: 3,
      seq: 2,
      commit: '26e57a26788f136ad35ff398293d604d0902465c',
      shortCommit: '26e57a2',
      date: '2026-12-14',
      committedAt: '2026-12-14T02:31:30+01:00',
      committedAtUnix: 1797211890,
      buildStamp: '2612140231',
      en: { shortSummary: 'Streamline cash bar', summary: 'EN 3', file: 'en/26e57a2.md' },
      de: { shortSummary: 'Aktionsleiste verschlanken', summary: 'DE 3', file: 'de/26e57a2.md' },
    },
    {
      index: 4,
      seq: 1,
      commit: 'bdb7428858a2d9d5b2e27261cade2973190aaffb',
      shortCommit: 'bdb7428',
      date: '2026-12-12',
      committedAt: null,
      committedAtUnix: null,
      buildStamp: null,
      en: { shortSummary: 'SumUp MQTT webhooks', summary: 'EN 4', file: 'en/bdb7428.md' },
      de: { shortSummary: 'SumUp MQTT Webhooks', summary: 'DE 4', file: 'de/bdb7428.md' },
    },
  ];

  const commitIndex = {};
  for (const e of entries) commitIndex[e.shortCommit] = e.index;

  return {
    schemaVersion: 1,
    order: 'newest-first',
    count: entries.length,
    channels: {
      release: {
        channel: 'release',
        buildId: '2612140250-726b5cc',
        commit: '726b5cc',
        entryIndex: 3,
        resolvedCommit: '26e57a2',
        resolution: 'ancestor',
      },
      candidate: {
        channel: 'candidate',
        buildId: '2612220216-f325554',
        commit: 'f325554',
        entryIndex: 0,
        resolvedCommit: 'f325554',
        resolution: 'exact',
      },
      snapshot: {
        channel: 'snapshot',
        buildId: '2612220216-f325554',
        commit: 'f325554',
        entryIndex: 0,
        resolvedCommit: 'f325554',
        resolution: 'exact',
      },
    },
    commitIndex,
    commitAliases: {
      '726b5cc': 3, // non-changelog commit right after 26e57a2, before c741a56
      '7048028': 3, // another non-changelog commit before c741a56
    },
    entries,
  };
}

test('parseBuildId parses release, dev, sha, stamp, and date inputs', () => {
  assert.deepEqual(parseBuildId('2612140250-726b5cc'), {
    raw: '2612140250-726b5cc',
    stamp: '2612140250',
    date: '2026-12-14',
    sha: '726b5cc',
  });
  assert.deepEqual(parseBuildId('dev-F325554'), {
    raw: 'dev-F325554',
    stamp: '',
    date: '',
    sha: 'f325554',
  });
  assert.deepEqual(parseBuildId('f3255542754dee81ea485790e4bc25254acd2767'), {
    raw: 'f3255542754dee81ea485790e4bc25254acd2767',
    stamp: '',
    date: '',
    sha: 'f3255542754dee81ea485790e4bc25254acd2767',
  });
  assert.deepEqual(parseBuildId('2026-12-14'), {
    raw: '2026-12-14',
    stamp: '',
    date: '2026-12-14',
    sha: '',
  });
});

test('formatBuildStampFromUnix formats Europe/Berlin yymmddHHMM', () => {
  assert.equal(formatBuildStampFromUnix(1797902184), '2612220216');
  assert.equal(formatBuildStampFromUnix(1797213031), '2612140250');
});

test('parseChangelogMarkdown parses English and German entries', () => {
  const enMd = [
    '# QuixPOS Changelog — `f325554`',
    '',
    '- **Commit:** `f3255542754dee81ea485790e4bc25254acd2767` (`f325554`)',
    '- **Date:** 2026-12-22',
    '',
    '## Short Summary',
    '',
    'Add category info long-press dialog',
    '',
    '## Summary',
    '',
    'Added a read-only dialog.',
  ].join('\n');

  const deMd = [
    '# QuixPOS Änderungsprotokoll — `f325554`',
    '',
    '- **Commit:** `f3255542754dee81ea485790e4bc25254acd2767` (`f325554`)',
    '- **Datum:** 2026-12-22',
    '',
    '## Kurzzusammenfassung',
    '',
    'Kategorieinformationen per langem Drücken',
    '',
    '## Zusammenfassung',
    '',
    'Ein schreibgeschützter Dialog wurde hinzugefügt.',
  ].join('\n');

  const parsedEn = parseChangelogMarkdown(enMd, 'f325554.md', 'en');
  assert.equal(parsedEn.commit, 'f3255542754dee81ea485790e4bc25254acd2767');
  assert.equal(parsedEn.shortCommit, 'f325554');
  assert.equal(parsedEn.date, '2026-12-22');
  assert.equal(parsedEn.shortSummary, 'Add category info long-press dialog');
  assert.equal(parsedEn.summary, 'Added a read-only dialog.');

  const parsedDe = parseChangelogMarkdown(deMd, 'f325554.md', 'de');
  assert.equal(parsedDe.shortSummary, 'Kategorieinformationen per langem Drücken');
  assert.equal(parsedDe.summary, 'Ein schreibgeschützter Dialog wurde hinzugefügt.');
});

test('selectEntriesBetweenBuildIds handles non-changelog ancestor release -> candidate', () => {
  const idx = makeFixtureIndex();
  const result = selectEntriesBetweenBuildIds(
    idx,
    '2612140250-726b5cc',
    '2612220216-f325554',
  );
  assert.equal(result.status, 'update-available');
  assert.equal(result.from.resolution, 'ancestor');
  assert.equal(result.from.entryIndex, 3);
  assert.equal(result.to.resolution, 'exact');
  assert.equal(result.to.entryIndex, 0);
  assert.deepEqual(
    result.entries.map((e) => e.shortCommit),
    ['f325554', 'c9cc975', 'c741a56'],
  );
});

test('selectEntriesBetweenBuildIds handles non-changelog commit as target', () => {
  const idx = makeFixtureIndex();
  const result = selectEntriesBetweenBuildIds(
    idx,
    '2612121000-bdb7428',
    '2612140250-726b5cc',
  );
  assert.equal(result.status, 'update-available');
  assert.deepEqual(
    result.entries.map((e) => e.shortCommit),
    ['26e57a2'],
  );
});

test('selectEntriesBetweenBuildIds reports up-to-date and ahead-of-target cleanly', () => {
  const idx = makeFixtureIndex();

  const same = selectEntriesBetweenBuildIds(idx, '2612140250-726b5cc', '2612140255-7048028');
  assert.equal(same.status, 'up-to-date');
  assert.deepEqual(same.entries, []);

  const ahead = selectEntriesBetweenBuildIds(idx, 'candidate', 'release');
  assert.equal(ahead.status, 'ahead-of-target');
  assert.deepEqual(ahead.entries, []);
  assert.deepEqual(
    ahead.aheadEntries.map((e) => e.shortCommit),
    ['f325554', 'c9cc975', 'c741a56'],
  );
});

test('resolveBuildIdPosition uses buildStamp fallback without letting date override newer buildStamp', () => {
  const idx = makeFixtureIndex();
  idx.commitAliases = {}; // simulate missing Pos420 alias table

  // 2026-12-14 02:50 is AFTER 26e57a2 (02:31) and BEFORE c741a56 (10:24)
  const midDay = resolveBuildIdPosition(idx, '2612140250-deadbee');
  assert.equal(midDay.resolution, 'stamp');
  assert.equal(midDay.entryIndex, 3);
  assert.equal(midDay.resolvedCommit, '26e57a2');

  // 2026-12-14 01:00 is BEFORE both 2026-12-14 entries -> must NOT match c741a56 or 26e57a2
  const earlyDay = resolveBuildIdPosition(idx, '2612140100-deadbee');
  assert.equal(earlyDay.resolution, 'date');
  assert.equal(earlyDay.entryIndex, 4);
  assert.equal(earlyDay.resolvedCommit, 'bdb7428');

  // Build older than all changelog entries -> entryIndex === entries.length
  const ancient = resolveBuildIdPosition(idx, '2611271304-8bb344a');
  assert.equal(ancient.resolution, 'before-oldest');
  assert.equal(ancient.entryIndex, 5);

  const allFromAncient = selectEntriesBetweenBuildIds(idx, '2611271304-8bb344a', 'candidate');
  assert.equal(allFromAncient.entries.length, 5);
});

test('loadEntriesFromRepo preserves README same-day order and writeChangelogBundle prunes stale files', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quixpos-changelog-test-'));
  try {
    const repoDir = path.join(tmpDir, 'repo');
    const outDir = path.join(tmpDir, 'out');
    fs.mkdirSync(path.join(repoDir, 'en'), { recursive: true });
    fs.mkdirSync(path.join(repoDir, 'de'), { recursive: true });

    fs.writeFileSync(
      path.join(repoDir, 'README.md'),
      [
        '| Date | Commit | Summary |',
        '| --- | --- | --- |',
        '| 2026-12-22 | [`aaaa111`](en/aaaa111.md) | Second same-day |',
        '| 2026-12-22 | [`bbbb222`](en/bbbb222.md) | First same-day |',
      ].join('\n'),
    );
    fs.writeFileSync(
      path.join(repoDir, 'en', 'aaaa111.md'),
      '# Title\n- **Commit:** `aaaa111`\n- **Date:** 2026-12-22\n\n## Short Summary\n\nSecond same-day\n\n## Summary\n\nBody A\n',
    );
    fs.writeFileSync(
      path.join(repoDir, 'de', 'aaaa111.md'),
      '# Titel\n- **Commit:** `aaaa111`\n- **Datum:** 2026-12-22\n\n## Kurzzusammenfassung\n\nZweiter Eintrag\n\n## Zusammenfassung\n\nText A\n',
    );
    fs.writeFileSync(
      path.join(repoDir, 'en', 'bbbb222.md'),
      '# Title\n- **Commit:** `bbbb222`\n- **Date:** 2026-12-22\n\n## Short Summary\n\nFirst same-day\n\n## Summary\n\nBody B\n',
    );

    const { entries, commitIndex } = loadEntriesFromRepo(repoDir);
    assert.deepEqual(
      entries.map((e) => e.shortCommit),
      ['aaaa111', 'bbbb222'],
    );
    assert.equal(commitIndex.aaaa111, 0);
    assert.equal(commitIndex.bbbb222, 1);
    assert.equal(entries[1].de, null);
    assert.equal(entries[0].de.shortSummary, 'Zweiter Eintrag');

    // Seed stale file and verify pruning
    fs.mkdirSync(path.join(outDir, 'en'), { recursive: true });
    fs.writeFileSync(path.join(outDir, 'en', 'stale99.md'), 'old');
    writeChangelogBundle(outDir, repoDir, JSON.stringify({ entries }), renderViewerHtml());
    assert.equal(fs.existsSync(path.join(outDir, 'en', 'stale99.md')), false);
    assert.equal(fs.existsSync(path.join(outDir, 'en', 'aaaa111.md')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'index.json')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'index.html')), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
