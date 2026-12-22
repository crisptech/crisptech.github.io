import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  barWidths,
  byLatestRelease,
  changePercent,
  isWorse,
  compareVersions,
  formatBytes,
  formatDate,
  isVersionTag,
  latestRelease,
  latestVersion,
  primaryAsset,
  ratioPercent,
  releaseByVersion,
  releaseFeed,
  feedByProduct,
  releaseHeadline,
  releaseSummary,
  titleParts,
  sha256Of,
  mergedWithin,
  upstreamProjects,
  upstreamPulls,
  versionFromTag,
  isStarter,
  openIssues,
  communityCredits,
  creditsSearchUrl,
} from '../src/lib/data.ts';
import type { Release, Snapshot } from '../src/lib/data.ts';
import { ledger, measures, productHref, products } from '../src/data/products.ts';
import { LIBRARY_REPOS, ON_PERSONAL, ORG, OWNERS, PERSONAL, ROSTER_REPOS, SERVER_REPOS, SOFTWARE_REPOS, ownerOf, repoUrl } from '../src/data/roster.mjs';
import { isThirdParty, resourcesOf } from '../scripts/measure-pages.mjs';
import { ATTRIBUTION_LINE, cleanBody } from '../scripts/clean.mjs';
import { decodeEntities, isOwnPost, postedAtFromId, postFromOembed, shortLinks, stripEmoji } from '../scripts/x-oembed.mjs';
import { X_HANDLE, X_POSTS } from '../src/data/x.mjs';
import { currentAddress, isOutside, markOutsideLinks } from '../src/lib/links.ts';

const snapshot: Snapshot = JSON.parse(readFileSync(new URL('../src/data/snapshot.json', import.meta.url), 'utf8'));

const rel = (over: Partial<Release>): Release => ({
  tag: 'v1.0.0',
  name: null,
  url: 'https://example.test/r',
  publishedAt: '2026-01-01T00:00:00Z',
  prerelease: false,
  draft: false,
  body: '',
  assets: [],
  ...over,
});

test('formatBytes counts in 1024s, like Windows Explorer and browser.crisptech.dev', () => {
  assert.equal(formatBytes(94_118_621), '89.8 MB'); // crisp-0.18.0-win64.zip, as its own site shows it
  assert.equal(formatBytes(420_841), '411 KB'); // ChildLock 0.3.0
  assert.equal(formatBytes(1_023), '1023 B');
  assert.equal(formatBytes(1_024), '1 KB');
  assert.equal(formatBytes(1_048_576), '1.0 MB');
  assert.equal(formatBytes(1_610_612_736), '1.50 GB');
});

test('versionFromTag strips a leading v only before a digit', () => {
  assert.equal(versionFromTag('v1.5.0'), '1.5.0');
  assert.equal(versionFromTag('3.1.1'), '3.1.1');
  assert.equal(versionFromTag('vista'), 'vista');
  assert.equal(versionFromTag('stable-1.0.0'), '1.0.0');
  assert.equal(versionFromTag('v2.1.0-stable'), '2.1.0');
  assert.equal(versionFromTag('ffmpeg-9.0.2-fk3'), 'ffmpeg-9.0.2-fk3');
  assert.equal(isVersionTag('v1.5.0'), true);
  assert.equal(isVersionTag('ffmpeg-9.0.2-fk3'), false);
});

test('formatDate is day, short month, year in UTC', () => {
  assert.equal(formatDate('2026-11-12T23:59:00Z'), '12 Nov 2026');
});

test('latestRelease skips drafts and prereleases and picks the newest', () => {
  const repo = {
    description: null,
    url: '',
    language: null,
    license: null,
    pushedAt: '',
    releases: [
      rel({ tag: 'v3.0.0', publishedAt: '2026-03-01T00:00:00Z', prerelease: true }),
      rel({ tag: 'v1.0.0', publishedAt: '2026-01-01T00:00:00Z' }),
      rel({ tag: 'v2.0.0', publishedAt: '2026-02-01T00:00:00Z' }),
      rel({ tag: 'v4.0.0', publishedAt: '2026-04-01T00:00:00Z', draft: true }),
    ],
  };
  assert.equal(latestRelease(repo)?.tag, 'v2.0.0');
  assert.equal(latestRelease(undefined), null);
});

test('primaryAsset picks the runnable Windows file, never a checksum or a wheel', () => {
  const r = rel({
    assets: [
      { name: 'App-1.0-win64.zip.sha256', size: 90, url: 'a', digest: null },
      { name: 'lib-1.0-cp310-abi3-win_amd64.whl', size: 5, url: 'b', digest: null },
      { name: 'App-1.0-win64.zip', size: 100, url: 'c', digest: null },
    ],
  });
  assert.equal(primaryAsset(r)?.name, 'App-1.0-win64.zip');
  assert.equal(primaryAsset(rel({ assets: [{ name: 'x.whl', size: 1, url: 'd', digest: null }] })), null);
  assert.equal(primaryAsset(null), null);
});

test('sha256Of accepts only a full sha256 digest', () => {
  const hash = 'a'.repeat(64);
  assert.equal(sha256Of({ name: 'f', size: 1, url: 'u', digest: `sha256:${hash}` }), hash);
  assert.equal(sha256Of({ name: 'f', size: 1, url: 'u', digest: 'md5:abc' }), null);
  assert.equal(sha256Of({ name: 'f', size: 1, url: 'u', digest: null }), null);
});

test('upstreamPulls keeps merged pull requests to other owners only', () => {
  const pulls = [
    { repo: 'other/thing', number: 1, title: 'merged', url: 'u1', mergedAt: '2026-09-01T00:00:00Z' },
    { repo: 'other/thing', number: 2, title: 'open', url: 'u2', mergedAt: null },
    { repo: 'PureTechTeam/bytes', number: 3, title: 'own fork', url: 'u3', mergedAt: '2026-09-02T00:00:00Z' },
    { repo: 'else/where', number: 4, title: 'newer', url: 'u4', mergedAt: '2026-10-01T00:00:00Z' },
  ];
  assert.deepEqual(
    upstreamPulls(pulls, 'puretechteam').map((p) => p.number),
    [4, 1],
  );
});

test('upstreamPulls leaves out pull requests into the org as well as the personal account', () => {
  const pulls = [
    { repo: 'crisptech/childlock', number: 1, title: 'own app, moved', url: 'u1', mergedAt: '2026-11-28T00:00:00Z' },
    { repo: `${PERSONAL}/Latheport`, number: 2, title: 'own app', url: 'u2', mergedAt: '2026-11-28T00:00:00Z' },
    { repo: 'mozilla/sccache', number: 3, title: 'upstream', url: 'u3', mergedAt: '2026-11-27T00:00:00Z' },
  ];
  assert.deepEqual(upstreamPulls(pulls, OWNERS).map((p) => p.number), [3]);
});

test('links follow each repository to its owner', () => {
  assert.deepEqual(OWNERS, [ORG, PERSONAL]);
  assert.equal(repoUrl('childlock'), 'https://github.com/crisptech/childlock');
  assert.equal(repoUrl('Latheport'), `https://github.com/${ORG}/Latheport`);
  for (const repo of ON_PERSONAL) assert.ok(ROSTER_REPOS.includes(repo), `${repo} is not on the roster`);
  for (const repo of ROSTER_REPOS) assert.ok([ORG, PERSONAL].includes(ownerOf(repo)));
});

test('no page links to the old owner by hand', async () => {
  const { readdirSync } = await import('node:fs');
  const files = ['src/data', 'src/pages', 'src/components', 'src/layouts'].flatMap((d) =>
    readdirSync(new URL(`../${d}/`, import.meta.url), { recursive: true })
      .filter((f) => /\.(ts|mjs|astro)$/.test(String(f)))
      .map((f) => `${d}/${f}`),
  );
  const hits = files.filter((f) =>
    /github\.com\/puretechteam/i.test(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')),
  );
  assert.deepEqual(hits, []);
});

test('releaseHeadline drops the heading marks and the date', () => {
  assert.equal(releaseHeadline(rel({ body: '### 2026-11-12: Latheport 1.5.0, an editor\n\ntext' })), 'Latheport 1.5.0, an editor');
  assert.equal(releaseHeadline(rel({ body: '- a list', name: 'ConvertAll 1.2.0' })), 'ConvertAll 1.2.0');
  assert.equal(releaseHeadline(rel({ body: '' })), 'v1.0.0');
  assert.equal(releaseHeadline(rel({ body: 'New:\n\n![a picture](x.png)', name: 'App 0.2.0' })), 'App 0.2.0');
  assert.equal(
    releaseHeadline(rel({ body: '**Download:** `App.zip` below.\n\n### 2026-11-12: App 1.5.0, an editor\n\ntext' })),
    'App 1.5.0, an editor',
  );
  assert.equal(releaseHeadline(rel({ body: 'What changed: [CHANGELOG.md](https://example.test)', name: 'lib 0.4.0' })), 'lib 0.4.0');
  assert.equal(
    releaseHeadline(rel({ body: 'App 3.0.0 is a brand new desktop app on a new core. Free and open.\n\n## Highlights' })),
    'App 3.0.0 is a brand new desktop app on a new core.',
  );
});

test('releaseSummary drops the leading name and version', () => {
  assert.equal(
    releaseSummary(rel({ body: '### 2026-11-12: Latheport 1.5.0 (was ConvertAll), a photo editor, PDF tools' })),
    'A photo editor, PDF tools',
  );
  assert.equal(releaseSummary(rel({ body: '## 2026-11-05: ConvertAll 1.4.0, no ImageMagick needed' })), 'No ImageMagick needed');
  assert.equal(releaseSummary(rel({ body: '', name: 'ConvertAll 1.2.0' })), '');
  assert.equal(releaseSummary(rel({ body: '# A correction and an apology' })), 'A correction and an apology');
  assert.equal(releaseSummary(rel({ body: '## FrameKeep 3.1.1: Recordings fix' })), 'Recordings fix');
  assert.equal(releaseSummary(rel({ body: '# V2.1.0 Changelog' })), '');
  assert.equal(releaseSummary(rel({ body: 'Licensed under GPLv3 - see LICENSE file for details' })), '');
});

test('releaseSummary skips a heading that is only a version and date, and finds the news below the download steps', () => {
  // A changelog-style heading, then the one-line summary.
  assert.equal(releaseSummary(rel({ body: '## 0.7.0 - 2026-12-19\n\nJump within Spotify songs.\n\n- Details.' })), 'Jump within Spotify songs.');
  assert.equal(releaseSummary(rel({ body: '## v1.2.0: 2026-12-19\n\nFaster start.' })), 'Faster start.');
  // The same warning and download steps every time, and what changed under "New in".
  const body = [
    'Developer preview. **Do not sign in to real accounts with this release.**',
    '',
    '## Download and run',
    '',
    '- `app-0.15.0-win64.zip` (89.6 MB)',
    '',
    '## New in 0.15.0',
    '',
    '- **Sites with a revoked certificate are refused.** A certificate is revoked when it should no longer be trusted.',
    '',
    '## Known limits',
  ].join('\n');
  assert.equal(releaseSummary(rel({ body, name: 'App 0.15.0' })), 'Sites with a revoked certificate are refused');
  assert.equal(releaseSummary(rel({ body: "## Download\n\n- app.zip\n\n## What's new\n\nTabs sleep." })), 'Tabs sleep.');
  // Without a news heading the first line that says something still wins.
  assert.equal(releaseSummary(rel({ body: '## Download and run\n\nUnpack the zip and run it.' })), 'Unpack the zip and run it.');
});

test('notes that open with a label and a list get the label and the first point', () => {
  const body = 'New look:\n\n- Settings is rebuilt in the Windows 11 style: a header, one card per group.\n- New icon.\n\nFixed:\n\n- A thing.';
  assert.equal(releaseHeadline(rel({ body })), 'New look: Settings is rebuilt in the Windows 11 style');
  assert.equal(releaseSummary(rel({ body })), 'New look: Settings is rebuilt in the Windows 11 style');
  assert.equal(
    releaseSummary(rel({ body: 'New:\n\n- Lock only the keyboard, from the tray (**Lock only**) or the [hotkey](https://example.test). More.' })),
    'New: Lock only the keyboard, from the tray (Lock only) or the hotkey',
  );
  const long = 'New:\n- ' + 'word '.repeat(40) + 'end';
  const clipped = releaseHeadline(rel({ body: long }));
  assert.ok(clipped.length <= 120 && clipped.endsWith('...'), clipped);
  assert.equal(releaseHeadline(rel({ body: 'New:\n\nplain text, not a list', name: 'App 1.0.0' })), 'App 1.0.0');
});

test('byLatestRelease puts the newest release first and unreleased entries last', () => {
  const repo = (date: string | null) => ({
    description: null,
    url: '',
    language: null,
    license: null,
    pushedAt: '',
    releases: date ? [rel({ publishedAt: date })] : [],
  });
  const snap = {
    fetchedAt: '',
    pulls: [],
    repos: { a: repo('2026-10-31T00:00:00Z'), b: repo(null), c: repo('2026-11-15T00:00:00Z'), d: repo('2026-10-31T00:00:00Z') },
  };
  const order = byLatestRelease([{ repo: 'a' }, { repo: 'b' }, { repo: 'c' }, { repo: 'd' }], snap).map((x) => x.repo);
  assert.deepEqual(order, ['c', 'a', 'd', 'b']);
});

test('barWidths scales both bars to the larger value', () => {
  assert.deepEqual(barWidths(68, 38), { before: 100, after: 56 });
  assert.deepEqual(barWidths(383.5, 411.5), { before: 93, after: 100 });
  assert.deepEqual(barWidths(4, 0), { before: 100, after: 0 });
  assert.deepEqual(barWidths(1000, 1), { before: 100, after: 1 });
  assert.deepEqual(barWidths(0, 0), { before: 0, after: 0 });
});

test('ratioPercent stays between 1 and 100', () => {
  assert.equal(ratioPercent(68, 38), 56);
  assert.equal(ratioPercent(388.8, 28.9), 7);
  assert.equal(ratioPercent(1000, 1), 1);
  assert.equal(ratioPercent(10, 20), 100);
  assert.equal(ratioPercent(0, 5), 100);
});

test('releaseFeed is newest first and limited to the repos asked for', () => {
  const feed = releaseFeed(snapshot, SOFTWARE_REPOS);
  assert.ok(feed.length > 0);
  for (let i = 1; i < feed.length; i++) {
    assert.ok(feed[i - 1].release.publishedAt >= feed[i].release.publishedAt);
  }
  assert.ok(feed.every((f) => SOFTWARE_REPOS.includes(f.repo)));
});

test('feedByProduct folds a fast product into one entry, newest product first', () => {
  const rel = (tag: string, publishedAt: string) => ({ tag, publishedAt }) as Release;
  const feed = [
    { repo: 'fast', release: rel('v0.3.0', '2026-12-20T10:00:00Z') },
    { repo: 'slow', release: rel('v2.0.0', '2026-12-19T10:00:00Z') },
    { repo: 'fast', release: rel('v0.2.0', '2026-12-18T10:00:00Z') },
    { repo: 'fast', release: rel('v0.1.0', '2026-12-17T10:00:00Z') },
    { repo: 'slow', release: rel('v1.0.0', '2026-12-01T10:00:00Z') },
  ];
  const groups = feedByProduct(feed);
  assert.deepEqual(groups.map((g) => g.repo), ['fast', 'slow']);
  assert.equal(groups[0].latest.tag, 'v0.3.0');
  assert.deepEqual(groups[0].older.map((r) => r.tag), ['v0.2.0', 'v0.1.0']);
  assert.deepEqual(groups[1].older.map((r) => r.tag), ['v1.0.0']);
  // Order of the input does not matter.
  assert.deepEqual(feedByProduct([...feed].reverse()), groups);
  assert.deepEqual(feedByProduct([]), []);
});

test('feedByProduct on the real snapshot: one entry per product, and the first holds the newest release', () => {
  const feed = releaseFeed(snapshot, ROSTER_REPOS).filter((f) => isVersionTag(f.release.tag));
  const groups = feedByProduct(feed);
  assert.equal(new Set(groups.map((g) => g.repo)).size, groups.length);
  assert.equal(groups[0].latest, feed[0].release);
  assert.equal(groups.reduce((n, g) => n + 1 + g.older.length, 0), feed.length);
});

// ---- the real snapshot and the curated content agree with each other

const INACTIVE = [
  'pixel-coord', 'autosrt', 'kiloton', 'chromaclick', 'whisperserve',
  'api-explorer', 'tech-trend-pulse', 'package-ecosystem', 'infra-map', 'nous',
];

test('the roster holds none of the inactive projects', () => {
  const roster = ROSTER_REPOS.map((r) => r.toLowerCase());
  for (const name of INACTIVE) assert.ok(!roster.includes(name), `${name} is in the roster`);
});

test('the snapshot covers exactly the roster', () => {
  assert.deepEqual(Object.keys(snapshot.repos).sort(), [...ROSTER_REPOS].sort());
});

test('the server tools are on the roster but are not software', () => {
  for (const repo of SERVER_REPOS) {
    assert.ok(ROSTER_REPOS.includes(repo), `${repo} is not on the roster`);
    assert.ok(!SOFTWARE_REPOS.includes(repo), `${repo} is listed as software`);
  }
});

test('every product with a page here has content for it', () => {
  // pages.ts imports screenshots, which Node cannot load, so its keys are read from the text.
  const source = readFileSync(new URL('../src/data/pages.ts', import.meta.url), 'utf8');
  for (const p of products.filter((p) => p.page)) {
    const key = /^[a-z]+$/.test(p.slug) ? p.slug : `'${p.slug}'`;
    assert.ok(source.includes(`\n  ${key}: {`), `${p.slug} has no page content`);
  }
});

test('every product points at a roster repository', () => {
  for (const p of products) assert.ok(SOFTWARE_REPOS.includes(p.repo), `${p.repo} is not software`);
});

test('every ledger entry is backed by a line in that release', () => {
  for (const item of ledger) {
    const release = releaseByVersion(snapshot.repos.Latheport, item.version);
    assert.ok(release, `no ${item.version} release for ${item.name}`);
    assert.ok(release.body.includes(item.name), `${item.name} is not mentioned in the ${item.version} notes`);
  }
});

test('Latheport links go to its own site, and the home page no longer shows its figures', () => {
  const lp = products.find((p) => p.repo === 'Latheport')!;
  assert.equal(productHref(lp, 'repo'), 'https://latheport.crisptech.dev/');
  assert.equal(lp.page, false);
  const fk = products.find((p) => p.repo === 'framekeep')!;
  assert.equal(productHref(fk, 'repo'), '/software/framekeep/');
  assert.ok(measures.length > 0 && measures.every((m) => m.product !== 'Latheport'));
});

test('upstreamProjects groups by project, most merged first, ties to the newer merge', () => {
  const pulls = [
    { repo: 'a/one', number: 1, title: 't', url: 'u', mergedAt: '2026-09-01T00:00:00Z' },
    { repo: 'b/Two.rs', number: 2, title: 't', url: 'u', mergedAt: '2026-11-01T00:00:00Z' },
    { repo: 'a/one', number: 3, title: 't', url: 'u', mergedAt: '2026-10-01T00:00:00Z' },
    { repo: 'c/three', number: 4, title: 't', url: 'u', mergedAt: '2026-10-15T00:00:00Z' },
    { repo: 'c/three', number: 5, title: 'open', url: 'u', mergedAt: null },
  ];
  const projects = upstreamProjects(pulls, 'puretechteam');
  assert.deepEqual(
    projects.map((p) => [p.repo, p.pulls.map((x) => x.number)]),
    [
      ['a/one', [3, 1]],
      ['b/Two.rs', [2]],
      ['c/three', [4]],
    ],
  );
  assert.equal(projects[0].latest, '2026-10-01T00:00:00Z');
  assert.equal(projects[1].id, 'b-two-rs');
  assert.equal(projects[1].url, 'https://github.com/b/Two.rs');
  assert.equal(projects[1].mergedUrl, 'https://github.com/b/Two.rs/pulls?q=is%3Apr%20is%3Amerged%20author%3Apuretechteam');
  assert.deepEqual(upstreamProjects([], 'puretechteam'), []);
});

test('mergedWithin counts merges in the days up to the fetch time only', () => {
  const at = (mergedAt: string | null) => ({ repo: 'a/b', number: 1, title: 't', url: 'u', mergedAt });
  const pulls = [
    at('2026-11-24T10:00:00Z'), // inside
    at('2026-11-17T12:00:01Z'), // inside, just
    at('2026-11-17T12:00:00Z'), // exactly 7 days before: outside
    at('2026-11-25T00:00:00Z'), // after the fetch: outside
    at(null),
  ];
  assert.equal(mergedWithin(pulls, 7, '2026-11-24T12:00:00Z'), 2);
  assert.equal(mergedWithin([], 7, '2026-11-24T12:00:00Z'), 0);
});

test('every upstream pull request in the snapshot lands in exactly one project', () => {
  const pulls = upstreamPulls(snapshot.pulls, OWNERS);
  const projects = upstreamProjects(pulls, PERSONAL);
  assert.equal(projects.reduce((n, p) => n + p.pulls.length, 0), pulls.length);
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
});

test('upstream pull requests in the snapshot are all merged elsewhere', () => {
  const pulls = upstreamPulls(snapshot.pulls, OWNERS);
  assert.ok(pulls.length >= 5);
  assert.ok(pulls.every((p) => p.mergedAt && !OWNERS.some((o) => p.repo.toLowerCase().startsWith(`${o}/`))));
});

// ---- versions come from releases and from tags

test('compareVersions orders by number, not by text', () => {
  assert.ok(compareVersions('0.10.0', '0.9.0') > 0);
  assert.ok(compareVersions('1.2', '1.2.1') < 0);
  assert.equal(compareVersions('2.0', '2.0.0'), 0);
  assert.deepEqual(['0.4.1', '0.10.0', '0.2.0', '0.5.0'].sort(compareVersions), ['0.2.0', '0.4.1', '0.5.0', '0.10.0']);
});

test('latestVersion reads tags when there is no release, and ignores tags that are not versions', () => {
  const base = { description: null, url: '', language: null, license: null, pushedAt: '' };
  assert.equal(latestVersion({ ...base, releases: [], tags: ['v0.4.1', 'v0.5.0', 'v0.2.0'] }), '0.5.0');
  assert.equal(latestVersion({ ...base, releases: [], tags: ['ffmpeg-9.0.2-fk3', 'v3.1.1', 'v2.1.0-stable'] }), '3.1.1');
  assert.equal(latestVersion({ ...base, releases: [rel({ tag: 'v0.3.0' })], tags: ['v0.3.0', 'v0.4.0'] }), '0.4.0');
  assert.equal(latestVersion({ ...base, releases: [rel({ tag: 'v1.0.0' })] }), '1.0.0');
  assert.equal(latestVersion({ ...base, releases: [rel({ tag: 'v9.0.0', prerelease: true })], tags: [] }), null);
  assert.equal(latestVersion({ ...base, releases: [], tags: [] }), null);
  assert.equal(latestVersion(undefined), null);
});

test('every library on the site has a version', () => {
  for (const repo of LIBRARY_REPOS) {
    assert.ok(latestVersion(snapshot.repos[repo]), `${repo} has no version`);
  }
});

// ---- release notes are cleaned before they are stored

test('cleanBody drops copyright lines and keeps everything else', () => {
  const body = 'App - (C) 2025 Some Person\r\n\r\nLicensed under MIT\r\n© 2024 Someone\nCopyright 2023 Someone Else\nFour of them are copyrighted.';
  assert.equal(cleanBody(body), '\nLicensed under MIT\nFour of them are copyrighted.');
  assert.equal(cleanBody(null), '');
});

test('no stored release note carries a copyright line', () => {
  for (const [repo, data] of Object.entries(snapshot.repos)) {
    for (const release of data.releases) {
      const hit = release.body.split('\n').find((line) => ATTRIBUTION_LINE.test(line));
      assert.equal(hit, undefined, `${repo} ${release.tag} still has an attribution line`);
    }
  }
});

// ---- the page measurer

test('resourcesOf counts loads, not links to other pages', () => {
  const html = `
    <link rel="stylesheet" href="/a.css"><link rel="preload" href="/f.woff2" as="font">
    <link rel="canonical" href="https://example.test/"><a href="https://github.com/x">x</a>
    <script src="/s.js"></script><img src="/i.webp" alt="">`;
  assert.deepEqual(resourcesOf(html).sort(), ['/a.css', '/f.woff2', '/i.webp', '/s.js']);
});

test('isThirdParty spots absolute and protocol-relative URLs', () => {
  assert.equal(isThirdParty('https://cdn.example.test/x.js'), true);
  assert.equal(isThirdParty('//cdn.example.test/x.js'), true);
  assert.equal(isThirdParty('/_astro/x.js'), false);
});

test('a video counts its poster, and the video itself only when it is not preload="none"', () => {
  const lazy = `<video controls preload="none" poster="/media/v.webp"><source src="/media/v.mp4" type="video/mp4"></video>`;
  assert.deepEqual(resourcesOf(lazy), ['/media/v.webp']);
  const eager = `<video controls preload="auto" poster="/media/v.webp" src="/media/a.mp4"><source src="/media/v.mp4"></video>`;
  assert.deepEqual(resourcesOf(eager).sort(), ['/media/a.mp4', '/media/v.mp4', '/media/v.webp']);
});

// ---- posts from X

const oembed = (p: string, author = 'https://x.com/crisptechdev') => ({
  author_url: author,
  html: `<blockquote class="twitter-tweet" data-dnt="true">${p}&mdash; Crisp Tech (@crisptechdev) <a href="https://x.com/crisptechdev/status/1">November 15, 2026</a></blockquote>\n`,
});

test('postFromOembed keeps the words and paragraphs, drops the media link and spaces a glued link', () => {
  const post = postFromOembed(
    oembed(
      '<p lang="en" dir="ltr">ChildLock 0.3 got a makeover.<br><br>It&#39;s free for Windows:<a href="https://t.co/JTQPS5rDrP">https://t.co/JTQPS5rDrP</a> <a href="https://t.co/3H8WutmodX">pic.twitter.com/3H8WutmodX</a></p>',
    ),
  );
  assert.deepEqual(post, {
    text: "ChildLock 0.3 got a makeover.\n\nIt's free for Windows: https://t.co/JTQPS5rDrP",
    media: true,
    lang: 'en',
  });
  assert.deepEqual(shortLinks(post.text), ['https://t.co/JTQPS5rDrP']);
});

test('postFromOembed drops emoji and the hashtags a post ends on, and keeps a hashtag inside a sentence', () => {
  const post = postFromOembed(
    oembed(
      '<p lang="en" dir="ltr">🚀 We ship <a href="https://x.com/hashtag/Windows">#Windows</a> tools.<br><br>Built to last. ♻️<a href="https://x.com/hashtag/Tech">#Tech</a> <a href="https://x.com/hashtag/RightToRepair">#RightToRepair</a></p>',
    ),
  );
  assert.equal(post.text, 'We ship #Windows tools.\n\nBuilt to last.');
  assert.equal(post.media, false);
});

test('stripEmoji keeps typographic symbols and removes emoji, flags and joined sequences', () => {
  assert.equal(stripEmoji('© 2026 Pure Tech™, A ↔ B'), '© 2026 Pure Tech™, A ↔ B');
  assert.equal(stripEmoji('Locked 🔒 and ↔️ done'), 'Locked  and  done');
  assert.equal(stripEmoji('🇺🇸 👨‍💻 ok'), '  ok');
  assert.equal(decodeEntities('&lt;b&gt; &amp; &#39;x&#x27; &quot;'), `<b> & 'x' "`);
});

test('postedAtFromId reads the time out of an X post ID', () => {
  // X's own page showed this post at timestamp 1794835087000 (to the second).
  assert.equal(postedAtFromId('2122318299291672959'), '2026-11-16T13:18:07.975Z');
});

test('only posts by the account count as its own', () => {
  assert.equal(isOwnPost({ author_url: 'https://x.com/crisptechdev' }, X_HANDLE), true);
  assert.equal(isOwnPost({ author_url: 'https://twitter.com/CrispTechDev' }, X_HANDLE), true);
  assert.equal(isOwnPost({ author_url: 'https://x.com/crisptechdevfan' }, X_HANDLE), false);
  assert.throws(() => postFromOembed({ html: '<blockquote></blockquote>' }), /no post text/);
});

test('every stored post is one the site lists, by the account, with clean text and its real time', () => {
  const stored: { id: string; url: string; postedAt: string; text: string }[] = JSON.parse(
    readFileSync(new URL('../src/data/x-posts.json', import.meta.url), 'utf8'),
  ).posts;
  assert.ok(stored.length > 0);
  for (const p of stored) {
    assert.ok(X_POSTS.includes(p.id), `${p.id} is stored but not listed in src/data/x.mjs`);
    assert.equal(p.url, `https://x.com/${X_HANDLE}/status/${p.id}`);
    assert.equal(p.postedAt, postedAtFromId(p.id));
    assert.equal(stripEmoji(p.text), p.text, `${p.id} still has an emoji`);
    assert.deepEqual(shortLinks(p.text), [], `${p.id} still sends readers through t.co`);
  }
});

// ---- links that leave the site

test('outside links open in a new tab, and internal links, downloads and set targets are left alone', () => {
  const html = [
    '<body>',
    '<a href="https://github.com/puretechteam">GitHub</a>',
    '<a href="/software/">Software</a><a href="#main">Skip</a><a href="mailto:x@example.test">Mail</a>',
    '<a href="https://puretechteam.github.io/about/">About</a>',
    '<a class="btn" href="https://github.com/puretechteam/childlock/releases/download/v0.3.0/ChildLock.exe" data-dl>Download</a>',
    '<a href="https://example.test/file.zip" download>File</a>',
    '<a href="https://x.com/crisptechdev" target="_self">X</a>',
    '</body>',
  ].join('');
  const out = markOutsideLinks(html, 'puretechteam.github.io');
  const tags = [...out.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
  assert.equal(tags[0], '<a href="https://github.com/puretechteam" rel="noopener" aria-describedby="pt-new-tab" target="_blank">');
  for (const tag of tags.slice(1)) assert.doesNotMatch(tag, /_blank|pt-new-tab/, tag);
  assert.equal(out.match(/id="pt-new-tab"/g)?.length, 1);
  assert.match(out, /<span id="pt-new-tab" hidden>Opens in a new tab<\/span><\/body>/);
});

test('a marked link keeps the rel and description it already had, and a page with no outside links gets no note', () => {
  const out = markOutsideLinks('<a href="//cdn.example.test/" rel="me" aria-describedby="hint">x</a></body>', 'puretechteam.github.io');
  assert.match(out, /rel="me noopener"/);
  assert.match(out, /aria-describedby="hint pt-new-tab"/);
  const inside = '<a href="/updates/">Updates</a></body>';
  assert.equal(markOutsideLinks(inside, 'puretechteam.github.io'), inside);
  assert.equal(isOutside('https://PURETECHTEAM.github.io/x/', 'puretechteam.github.io'), false);
});

test('when the opening says nothing, the summary comes from the first line further down that does', () => {
  // An image, then prose with bold words in it.
  assert.equal(releaseSummary(rel({ body: '![App](banner.png)\n\nFirst release. Download **App.exe** below.' })), 'First release.');
  // A download line and a heading with only the name, then a list.
  const body = '**Download:** `App.zip` below.\n### 2026-10-30: App 1.2.0\n- **Changed: Tool is no longer needed.** More words.';
  assert.equal(releaseSummary(rel({ body })), 'Changed: Tool is no longer needed');
  // A license line and a bare changelog heading, then a list.
  assert.equal(releaseSummary(rel({ body: 'Licensed under GPLv3\nv2.0.0 Changelog\n- Fixed the start.' })), 'Fixed the start');
  // Nothing but pointers stays empty.
  assert.equal(releaseSummary(rel({ body: '**Full Changelog**: https://example.test/compare' })), '');
  assert.equal(releaseSummary(rel({ body: 'What changed: [CHANGELOG.md](https://example.test)' })), '');
});

test('releaseSummary: a one-word label brings the sentence after it', () => {
  const body = '## New in 0.16.0\n\n- **Downloads.** Links to files did nothing until now. The app asks where to save.\n- More.';
  assert.equal(releaseSummary(rel({ body, name: 'App 0.16.0' })), 'Downloads. Links to files did nothing until now');
  // Two words or more already say something, and a label with nothing after it stays as it is.
  assert.equal(releaseSummary(rel({ body: '## New in 0.13.0\n\n- **Newer WebKit.** The engine moved on.' })), 'Newer WebKit');
  assert.equal(releaseSummary(rel({ body: '## New in 0.2.0\n\n- Tabs.' })), 'Tabs');
});

test('titleParts: backticks in a GitHub title mark code', () => {
  assert.deepEqual(titleParts('YAML: `country: NO` becomes false'), [
    { text: 'YAML: ', code: false },
    { text: 'country: NO', code: true },
    { text: ' becomes false', code: false },
  ]);
  assert.deepEqual(titleParts('`--help` exits'), [{ text: '--help', code: true }, { text: ' exits', code: false }]);
  assert.deepEqual(titleParts('No code'), [{ text: 'No code', code: false }]);
  assert.deepEqual(titleParts('One ` alone'), [{ text: 'One ` alone', code: false }]);
});

test('a product whose newest release says not to sign in to real accounts carries a warning', () => {
  const told = products.filter((p) => /do not sign in to real accounts/i.test(latestRelease(snapshot.repos[p.repo])?.body ?? ''));
  assert.deepEqual(told.filter((p) => !p.warning).map((p) => p.name), []);
});

test('a worse figure is spotted in both directions, with its change', () => {
  assert.equal(isWorse(383.5, 411.5), true);
  assert.equal(isWorse(68, 38), false);
  assert.equal(isWorse(27, 34, 'higher'), false);
  assert.equal(isWorse(34, 27, 'higher'), true);
  assert.equal(changePercent(383.5, 411.5), 7);
  assert.equal(changePercent(0, 5), 0);
});

test('open issues put starter issues first, then the newest, across repositories', () => {
  const issue = (number: number, createdAt: string, labels: string[] = []) => ({
    number, title: `#${number}`, url: `u${number}`, labels, comments: 0, createdAt, assigned: false,
  });
  const repo = (issues?: ReturnType<typeof issue>[]) => ({
    description: null, url: '', language: null, license: null, pushedAt: '', releases: [], issues,
  });
  const snap = {
    fetchedAt: '2026-11-28T00:00:00Z',
    pulls: [],
    repos: {
      a: repo([issue(1, '2026-11-01T00:00:00Z'), issue(2, '2026-11-20T00:00:00Z', ['good first issue'])]),
      b: repo([issue(3, '2026-11-25T00:00:00Z'), issue(4, '2026-11-02T00:00:00Z', ['Help Wanted'])]),
      c: repo(),
    },
  };
  assert.deepEqual(openIssues(snap, ['a', 'b', 'c']).map((i) => `${i.repo}#${i.number}`), ['a#2', 'b#4', 'b#3', 'a#1']);
  assert.deepEqual(openIssues(snap, ['b']).map((i) => i.number), [4, 3]);
  assert.equal(isStarter(issue(5, '', ['bug'])), false);
  assert.equal(isStarter(issue(6, '', ['bug', 'good first issue'])), true);
});

import { nextPieces, nextRow } from '../src/data/next.ts';

test('Latheport 2.0 row: some parts done, some left, done ones first, then being built, every icon drawable', () => {
  const done = nextPieces.filter((p) => p.done).length;
  const building = nextPieces.filter((p) => !p.done && p.building).length;
  assert.ok(done > 0 && done + building < nextPieces.length);
  assert.ok(!nextPieces.some((p) => p.done && p.building), 'a done piece is not also being built');
  const row = nextRow();
  assert.equal(row.length, nextPieces.length);
  const state = (p: { done: boolean; building?: boolean }) => (p.done ? 'done' : p.building ? 'building' : 'left');
  assert.deepEqual(row.map(state), [
    ...Array(done).fill('done'),
    ...Array(building).fill('building'),
    ...Array(nextPieces.length - done - building).fill('left'),
  ]);
  for (const p of nextPieces) {
    assert.match(p.icon, /^<(path|rect|circle)\b[^]*\/>$/, p.name);
    assert.doesNotMatch(p.icon, /<script|on\w+=|href=/i, p.name);
  }
});

test('Latheport 2.0 row never hints at what the roadmap keeps private', () => {
  const words = nextPieces.map((p) => p.name).join(' ').toLowerCase();
  for (const banned of ['mac', 'linux', 'chromecast', 'castport', 'vlc', 'adobe', 'windirstat']) {
    assert.ok(!words.includes(banned), banned);
  }
});

import { server } from '../src/data/games.ts';

test('the game server line points at its own site, never at the raw game address', () => {
  const url = new URL(server.href);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.host, server.host);
  assert.ok(server.host.endsWith('.crisptech.dev'));
  const words = Object.values(server).join(' ');
  assert.doesNotMatch(words, /ply\.gg|playit|\d+\.\d+\.\d+\.\d+|steam:/i);
});

import { STALE_MS, serverStatus } from '../src/lib/jailbreak.ts';

test('game server status: live numbers when fresh, last update when old, nothing when missing or malformed', () => {
  const now = Date.parse('2026-12-07T21:15:00Z');
  const file = (server: unknown, updated = '2026-12-07T21:10:18Z') => ({ updated, server });
  assert.deepEqual(serverStatus(file({ online: true, players: 3, max_players: 32 }), now), {
    online: true,
    text: 'Online now · 3 of 32 playing',
  });
  assert.equal(serverStatus(file({ online: true, players: 0, max_players: 32 }), now)?.text, 'Online now · 0 of 32 playing');
  assert.deepEqual(serverStatus(file({ online: false, players: 0, max_players: 32 }), now), { online: false, text: 'Offline right now' });
  assert.equal(serverStatus(file({ online: true }), now)?.text, 'Online now');
  assert.equal(serverStatus(file({ online: true, players: -1, max_players: 32 }), now)?.text, 'Online now');
  // An old file never says online or offline, only when it last came in (the writer may be what stopped).
  const ago = (ms: number) => new Date(now - ms).toISOString();
  const on = { online: true, players: 3, max_players: 32 };
  assert.deepEqual(serverStatus(file(on, ago(STALE_MS + 60000)), now), { online: false, text: 'Last update 31 minutes ago' });
  assert.equal(serverStatus(file(on, ago(3 * 3600000 + 5)), now)?.text, 'Last update 3 hours ago');
  assert.equal(serverStatus(file(on, ago(60 * 60000)), now)?.text, 'Last update 1 hour ago');
  assert.equal(serverStatus(file(on, ago(3 * 86400000)), now)?.text, 'Last update 3 days ago');
  assert.equal(serverStatus(file(on, ago(-10 * 60000)), now), null);
  assert.equal(serverStatus(file(on, 'soon'), now), null);
  assert.equal(serverStatus(file({ players: 3 }), now), null);
  for (const bad of [null, undefined, 'x', 42, [], {}]) assert.equal(serverStatus(bad, now), null);
});

test('the roster follows the renamed account and the move to the org', () => {
  assert.equal(PERSONAL, 'luciertanner');
  assert.deepEqual(ON_PERSONAL, []);
  assert.equal(repoUrl('Latheport'), 'https://github.com/crisptech/Latheport');
});

test('links in copied posts skip the address that died with the rename', () => {
  assert.equal(currentAddress('https://puretechteam.github.io/'), 'https://crisptech.dev/');
  assert.equal(currentAddress('https://puretechteam.github.io/software/latheport/?a=1#x'), 'https://crisptech.dev/software/latheport/?a=1#x');
  assert.equal(currentAddress('http://PureTechTeam.github.io'), 'https://crisptech.dev/');
  // The renamed GitHub org: the project's current address, path kept. Other GitHub addresses are left alone.
  assert.equal(currentAddress('https://github.com/puretechteam/Latheport'), 'https://github.com/crisptech/Latheport');
  assert.equal(currentAddress('https://github.com/PureTechTeam/childlock/releases?x=1#y'), 'https://github.com/crisptech/childlock/releases?x=1#y');
  assert.equal(currentAddress('https://github.com/puretechteam'), 'https://github.com/crisptech');
  assert.equal(currentAddress('https://github.com/erkamyaman/rustify'), 'https://github.com/erkamyaman/rustify');
  assert.equal(currentAddress('https://gist.github.com/puretechteam/1'), 'https://gist.github.com/puretechteam/1');
  assert.equal(currentAddress('https://notpuretechteam.github.io/'), 'https://notpuretechteam.github.io/');
  // No copied post should link to the dead address once it is shown.
  const posts = JSON.parse(readFileSync(new URL('../src/data/x-posts.json', import.meta.url), 'utf8')).posts;
  const links = posts.flatMap((p: { text: string }) => p.text.match(/https?:\/\/\S+/g) ?? []);
  assert.ok(links.some((l: string) => /puretechteam\.github\.io/i.test(l)), 'fixture has the old address');
  assert.ok(links.every((l: string) => !/puretechteam\.github\.io/i.test(currentAddress(l))));
  assert.ok(links.every((l: string) => !/puretechteam/i.test(currentAddress(l))), 'a shown link names the old org');
});

test('communityCredits: counts merged pull requests per person, most first, then by name', () => {
  const pr = (author: string, mergedAt: string | null = '2026-12-10T00:00:00Z') => ({
    repo: 'Latheport', number: 1, author, url: 'https://github.com/x', mergedAt,
  });
  const c = communityCredits([pr('b'), pr('a'), pr('Zed'), pr('Zed'), pr('c', null)]);
  assert.equal(c.total, 4);
  assert.deepEqual(c.people, [
    { author: 'Zed', count: 2 },
    { author: 'a', count: 1 },
    { author: 'b', count: 1 },
  ]);
  assert.deepEqual(communityCredits([]), { total: 0, people: [] });
});

test('creditsSearchUrl: searches only the repositories the count covers', () => {
  const pr = (repo: string, author: string, mergedAt: string | null = '2026-12-10T00:00:00Z') => ({
    repo, number: 1, author, url: 'https://github.com/x', mergedAt,
  });
  const pulls = [pr('Latheport', 'a'), pr('Latheport', 'a'), pr('pixport', 'a'), pr('meshport', 'a', null), pr('bookport', 'b')];
  const q = new URL(creditsSearchUrl(pulls, 'a', (r) => (r === 'pixport' ? 'someone' : 'crisptech'))).searchParams.get('q');
  assert.equal(q, 'is:pr is:merged author:a repo:crisptech/Latheport repo:someone/pixport');
});

test('snapshot: every name on the Thank you list links to a search over exactly the repositories counted', () => {
  const community = snapshot.community ?? [];
  for (const { author } of communityCredits(community).people) {
    const q = new URL(creditsSearchUrl(community, author, ownerOf)).searchParams.get('q') ?? '';
    const linked = [...q.matchAll(/repo:[^/\s]+\/(\S+)/g)].map((m) => m[1]).sort();
    const counted = [...new Set(community.filter((p) => p.author === author && p.mergedAt).map((p) => p.repo))].sort();
    assert.deepEqual(linked, counted, author);
    assert.ok(q.includes(`author:${author}`));
  }
});

test('snapshot: community pull requests come from roster repositories and never from the owner', () => {
  const community = snapshot.community ?? [];
  for (const p of community) {
    assert.ok(ROSTER_REPOS.includes(p.repo), `${p.repo} is not on the roster`);
    assert.notEqual(p.author.toLowerCase(), PERSONAL.toLowerCase());
    assert.ok(!p.author.endsWith('[bot]'), `${p.author} is a bot`);
  }
});

test('Crisp browser links to its own site', () => {
  const browser = products.find((p) => p.slug === 'crisp-browser');
  assert.equal(browser?.site, 'https://browser.crisptech.dev/');
});

test("ChildLock's size chart counts the way its download box does", () => {
  // Read from the text: pages.ts imports screenshots, which Node cannot load.
  const source = readFileSync(new URL('../src/data/pages.ts', import.meta.url), 'utf8');
  const row = source.split("label: 'Size of the exe'")[1]?.match(/before: .*?text: '([^']+)'[\s\S]*?after: .*?text: '([^']+)'/);
  assert.ok(row);
  // The exact sizes, 392,681 and 421,353 bytes, are in the ChildLock 0.3.0 release notes.
  assert.equal(row[1], `${(392_681 / 1024).toFixed(1)} KB`);
  assert.equal(row[2], `${(421_353 / 1024).toFixed(1)} KB`);
});
