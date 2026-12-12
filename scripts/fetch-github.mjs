// Refreshes src/data/snapshot.json from the public GitHub API.
// The site builds from the snapshot, so a normal build needs no network.
// Usage: npm run snapshot   (set GITHUB_TOKEN to raise the rate limit; optional)

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ROSTER_REPOS, ORG, OWNERS, PERSONAL } from '../src/data/roster.mjs';
import { cleanBody } from './clean.mjs';

const API = 'https://api.github.com';
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'crisptech-website-build',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function get(path) {
  const res = await fetch(`${API}${path}`, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
  return res.json();
}

// The first owner that has the repository: the org, then the personal account.
async function findRepo(repo) {
  for (const owner of OWNERS) {
    const res = await fetch(`${API}/repos/${owner}/${repo}`, { headers });
    if (res.ok) return res.json();
    if (res.status !== 404) throw new Error(`${res.status} ${res.statusText} for /repos/${owner}/${repo}`);
  }
  throw new Error(`${repo} is not under ${OWNERS.join(' or ')}`);
}

function slimIssue(i) {
  return {
    number: i.number,
    title: i.title,
    url: i.html_url,
    labels: (i.labels ?? []).map((l) => (typeof l === 'string' ? l : l.name)),
    comments: i.comments,
    createdAt: i.created_at,
    assigned: (i.assignees ?? []).length > 0,
  };
}

function slimRelease(r) {
  return {
    tag: r.tag_name,
    name: r.name,
    url: r.html_url,
    publishedAt: r.published_at,
    prerelease: r.prerelease,
    draft: r.draft,
    body: cleanBody(r.body),
    assets: (r.assets ?? []).map((a) => ({
      name: a.name,
      size: a.size,
      url: a.browser_download_url,
      digest: a.digest ?? null,
    })),
  };
}

const repos = {};
for (const repo of ROSTER_REPOS) {
  // Tags are read too: some libraries are versioned with a tag and no GitHub release.
  // Open issues feed the Contribute page; the issues list also returns pull requests, which are dropped.
  const info = await findRepo(repo);
  const base = `/repos/${info.full_name}`;
  const [releases, tags, issues, community] = await Promise.all([
    get(`${base}/releases?per_page=30`),
    get(`${base}/tags?per_page=100`),
    get(`${base}/issues?state=open&per_page=100`),
    get(`${base}/community/profile`).catch(() => null),
  ]);
  repos[repo] = {
    description: info.description,
    url: info.html_url,
    language: info.language,
    license: info.license?.spdx_id ?? null,
    pushedAt: info.pushed_at,
    releases: releases.map(slimRelease),
    tags: tags.map((t) => t.name),
    issues: issues.filter((i) => !i.pull_request).map(slimIssue),
    contributing: community?.files?.contributing?.html_url ?? null,
  };
  console.log(`${info.full_name}: ${releases.length} releases, ${tags.length} tags, ${repos[repo].issues.length} open issues`);
}

// Search returns 100 a page and at most 1,000 in all, so read pages until one comes back short.
const items = [];
for (let page = 1; page <= 10; page++) {
  const search = await get(
    `/search/issues?q=${encodeURIComponent(`author:${PERSONAL} type:pr is:merged`)}&per_page=100&page=${page}`,
  );
  items.push(...search.items);
  if (search.items.length < 100 || items.length >= search.total_count) break;
}
const pulls = items.map((i) => ({
  repo: i.repository_url.replace(`${API}/repos/`, ''),
  number: i.number,
  title: i.title,
  url: i.html_url,
  mergedAt: i.pull_request?.merged_at ?? null,
}));
console.log(`merged pull requests found: ${pulls.length}`);

// Pull requests other people sent to our own repositories that were merged. Bots and repositories off the
// roster are left out. They fill the thank-you list on the Contribute page.
const rosterName = new Map(ROSTER_REPOS.map((r) => [r.toLowerCase(), r]));
const sent = [];
for (let page = 1; page <= 10; page++) {
  const search = await get(
    `/search/issues?q=${encodeURIComponent(`org:${ORG} type:pr is:merged -author:${PERSONAL}`)}&per_page=100&page=${page}`,
  );
  sent.push(...search.items);
  if (search.items.length < 100 || sent.length >= search.total_count) break;
}
const community = sent
  .filter((i) => i.user?.type !== 'Bot' && rosterName.has(i.repository_url.split('/').pop().toLowerCase()))
  .map((i) => ({
    repo: rosterName.get(i.repository_url.split('/').pop().toLowerCase()),
    number: i.number,
    author: i.user.login,
    url: i.html_url,
    mergedAt: i.pull_request?.merged_at ?? null,
  }));
console.log(`community pull requests found: ${community.length}`);

const out = fileURLToPath(new URL('../src/data/snapshot.json', import.meta.url));
await writeFile(out, JSON.stringify({ fetchedAt: new Date().toISOString(), repos, pulls, community }, null, 2) + '\n');
console.log(`wrote ${out}`);
