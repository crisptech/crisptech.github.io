// Pure functions that turn the GitHub snapshot into what pages show.
// No network and no file access here, so everything is testable.

export interface Asset {
  name: string;
  size: number;
  url: string;
  digest: string | null;
}

export interface Release {
  tag: string;
  name: string | null;
  url: string;
  publishedAt: string;
  prerelease: boolean;
  draft: boolean;
  body: string;
  assets: Asset[];
}

export interface RepoSnapshot {
  description: string | null;
  url: string;
  language: string | null;
  license: string | null;
  pushedAt: string;
  releases: Release[];
  /** Every git tag on the repository. Some libraries are versioned by tag alone, with no release. */
  tags?: string[];
  /** Open issues (pull requests left out), for the Contribute page. */
  issues?: Issue[];
  /** The repository's CONTRIBUTING file on GitHub, if it has one. */
  contributing?: string | null;
}

export interface Issue {
  number: number;
  title: string;
  url: string;
  labels: string[];
  comments: number;
  createdAt: string;
  /** Someone is assigned, so it is probably taken. */
  assigned: boolean;
}

export interface OpenIssue extends Issue {
  repo: string;
}

export interface Pull {
  repo: string;
  number: number;
  title: string;
  url: string;
  mergedAt: string | null;
}

/** A pull request someone outside Crisp Tech sent to one of our repositories, merged. */
export interface CommunityPull {
  repo: string;
  number: number;
  author: string;
  url: string;
  mergedAt: string | null;
}

export interface Snapshot {
  fetchedAt: string;
  repos: Record<string, RepoSnapshot>;
  pulls: Pull[];
  /** Missing in snapshots written before 0.9.0. */
  community?: CommunityPull[];
}

/** Merged community pull requests counted per person: most first, then by name. */
export function communityCredits(pulls: CommunityPull[]): { total: number; people: { author: string; count: number }[] } {
  const counts = new Map<string, number>();
  for (const p of pulls) if (p.mergedAt) counts.set(p.author, (counts.get(p.author) ?? 0) + 1);
  const people = [...counts]
    .map(([author, count]) => ({ author, count }))
    .sort((a, b) => b.count - a.count || a.author.localeCompare(b.author, 'en', { sensitivity: 'base' }));
  return { total: people.reduce((n, p) => n + p.count, 0), people };
}

/**
 * GitHub search for one person's merged pull requests, limited to the repositories their count covers,
 * so the page and the link show the same number.
 */
export function creditsSearchUrl(pulls: CommunityPull[], author: string, ownerOf: (repo: string) => string): string {
  const repos = [...new Set(pulls.filter((p) => p.mergedAt && p.author === author).map((p) => p.repo))];
  const scope = repos.map((r) => `repo:${ownerOf(r)}/${r}`).join(' ');
  return `https://github.com/search?q=${encodeURIComponent(`is:pr is:merged author:${author} ${scope}`.trim())}&type=pullrequests`;
}

/** Counted in 1024s, so a size here matches what Windows shows for the file, and browser.crisptech.dev. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

const VERSION_TAG = /^(?:v|stable-)?(\d+(?:\.\d+)*)(?:-stable)?$/i;

/** True for tags that name a version of the program ("v1.5.0", "v2.1.0-stable"), not a build part ("ffmpeg-9.0.2-fk3"). */
export function isVersionTag(tag: string): boolean {
  return VERSION_TAG.test(tag);
}

export function versionFromTag(tag: string): string {
  return tag.match(VERSION_TAG)?.[1] ?? tag;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function published(releases: Release[]): Release[] {
  return releases
    .filter((r) => !r.draft && !r.prerelease)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function latestRelease(repo: RepoSnapshot | undefined): Release | null {
  return repo ? (published(repo.releases)[0] ?? null) : null;
}

/** Orders versions by their numbers, so 0.10.0 comes after 0.9.0. Negative when a is older than b. */
export function compareVersions(a: string, b: string): number {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * The newest version a repository has, from its published releases and its
 * version tags together. A repository with tags but no release still has one.
 */
export function latestVersion(repo: RepoSnapshot | undefined): string | null {
  if (!repo) return null;
  const names = [...published(repo.releases).map((r) => r.tag), ...(repo.tags ?? [])];
  const versions = names.filter(isVersionTag).map(versionFromTag);
  return versions.length ? versions.sort(compareVersions).at(-1)! : null;
}

export function releaseByVersion(repo: RepoSnapshot | undefined, version: string): Release | null {
  return repo?.releases.find((r) => versionFromTag(r.tag) === version) ?? null;
}

/** The file a Windows user should download: an .exe or .zip, never a checksum or a wheel. */
export function primaryAsset(release: Release | null): Asset | null {
  if (!release) return null;
  const runnable = release.assets.filter((a) => /\.(exe|zip|msi)$/i.test(a.name));
  return runnable.find((a) => /win/i.test(a.name)) ?? runnable[0] ?? null;
}

export function sha256Of(asset: Asset | null): string | null {
  const m = asset?.digest?.match(/^sha256:([0-9a-f]{64})$/i);
  return m ? m[1] : null;
}

/** An issue labelled as a good place to start: "good first issue" or "help wanted". */
export function isStarter(issue: Issue): boolean {
  return issue.labels.some((l) => /good first issue|help wanted/i.test(l));
}

/** Open issues on the listed repositories: starter issues first, then the newest. */
export function openIssues(snapshot: Snapshot, repos: string[]): OpenIssue[] {
  return repos
    .flatMap((repo) => (snapshot.repos[repo]?.issues ?? []).map((issue) => ({ ...issue, repo })))
    .sort((a, b) => Number(isStarter(b)) - Number(isStarter(a)) || b.createdAt.localeCompare(a.createdAt));
}

/** Merged pull requests into repositories none of `owners` own, newest first. */
export function upstreamPulls(pulls: Pull[], owners: string | string[]): Pull[] {
  const own = [owners].flat().map((o) => `${o.toLowerCase()}/`);
  return pulls
    .filter((p) => p.mergedAt && !own.some((o) => p.repo.toLowerCase().startsWith(o)))
    .sort((a, b) => (b.mergedAt as string).localeCompare(a.mergedAt as string));
}

export interface UpstreamProject {
  repo: string;
  /** Anchor on the upstream page, such as "mozilla-sccache". */
  id: string;
  url: string;
  /** Our merged pull requests in this project, on GitHub. */
  mergedUrl: string;
  /** Newest first. */
  pulls: Pull[];
  latest: string;
}

/**
 * Merged pull requests grouped by project, so a page grows with the number of
 * projects, not the number of pull requests. Most merged first; a tie goes to
 * the project with the newer merge.
 */
export function upstreamProjects(pulls: Pull[], author: string): UpstreamProject[] {
  const groups = new Map<string, Pull[]>();
  for (const p of pulls) {
    if (!p.mergedAt) continue;
    groups.set(p.repo, [...(groups.get(p.repo) ?? []), p]);
  }
  return [...groups.entries()]
    .map(([repo, list]) => {
      const sorted = [...list].sort((a, b) => (b.mergedAt as string).localeCompare(a.mergedAt as string));
      return {
        repo,
        id: repo.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        url: `https://github.com/${repo}`,
        mergedUrl: `https://github.com/${repo}/pulls?q=${encodeURIComponent(`is:pr is:merged author:${author}`)}`,
        pulls: sorted,
        latest: sorted[0].mergedAt as string,
      };
    })
    .sort((a, b) => b.pulls.length - a.pulls.length || b.latest.localeCompare(a.latest));
}

/** How many pull requests were merged in the `days` days up to `asOf` (the snapshot's fetch time). */
export function mergedWithin(pulls: Pull[], days: number, asOf: string): number {
  const end = new Date(asOf).getTime();
  const start = end - days * 86_400_000;
  return pulls.filter((p) => {
    if (!p.mergedAt) return false;
    const t = new Date(p.mergedAt).getTime();
    return t > start && t <= end;
  }).length;
}

/**
 * A short line for a release, taken from the first line of its notes:
 * a heading without its date, or an opening sentence. Lists, images and
 * labels like "New:" say nothing by themselves, so those fall back to the name.
 */
export function releaseHeadline(release: Release): string {
  // Notes often open with a download line or an image, so a heading on the second line still counts.
  const opening = release.body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 2);
  const isHeading = (l: string) => /^#{1,6}\s/.test(l);
  const first = opening[0] ?? '';
  // Plain prose only: no lists, images, bold labels or links.
  const isProse = first !== '' && !isHeading(first) && !/^[-*!|<>\[]/.test(first) && !/\*\*|\]\(/.test(first) && !first.endsWith(':');
  const heading = isHeading(first) ? first : !isProse && opening[1] && isHeading(opening[1]) ? opening[1] : null;
  if (heading) {
    return heading
      .replace(/^#{1,6}\s+/, '')
      .replace(/^\d{4}-\d{2}-\d{2}:\s*/, '')
      .trim();
  }
  if (isProse) {
    const sentence = first.match(/^.{20,}?[.!?](?=\s|$)/)?.[0] ?? first;
    return sentence.length <= 180 ? sentence : first.slice(0, 177).trimEnd() + '...';
  }
  // Notes that open with a label and a list ("New look:" then points): the label and
  // the first point, up to its first full stop or colon, say what the release is about.
  const second = opening[1] ?? '';
  if (first.endsWith(':') && first.length <= 40 && /^[-*]\s/.test(second)) {
    const point = plainText(second.replace(/^[-*]\s+/, ''));
    const stop = point.search(/[.:](?:\s|$)/);
    const lead = (stop > 0 ? point.slice(0, stop) : point).trim();
    if (lead) return clip(`${first} ${lead}`, 120);
  }
  return release.name ?? release.tag;
}

/** Markdown emphasis, code marks and links removed, leaving the words. */
function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A GitHub title split where it marks code with backticks, so the marks can be shown as code instead. */
export function titleParts(title: string): { text: string; code: boolean }[] {
  return title
    .split(/(`[^`]+`)/)
    .filter((part) => part !== '')
    .map((part) => (/^`[^`]+`$/.test(part) ? { text: part.slice(1, -1), code: true } : { text: part, code: false }));
}

/** Cuts at a word boundary and marks the cut, when the text is longer than the limit. */
function clip(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 3);
  return cut.slice(0, cut.lastIndexOf(' ')).trimEnd() + '...';
}

/**
 * Most recently released first. Entries with no release go last, and ties keep the order they were given in.
 */
export function byLatestRelease<T extends { repo: string }>(items: T[], snapshot: Snapshot): T[] {
  return items
    .map((item, index) => ({ item, index, at: latestRelease(snapshot.repos[item.repo])?.publishedAt ?? '' }))
    .sort((a, b) => (a.at === b.at ? a.index - b.index : a.at < b.at ? 1 : -1))
    .map((entry) => entry.item);
}

/** The headline without a leading "Name 1.2.3," so it can sit beside the name and version. */
export function releaseSummary(release: Release): string {
  const rest = releaseHeadline(release)
    .replace(/^[^,.]*?\d+\.\d+(?:\.\d+)?(?:\s*\([^)]*\))?\s*(?:[,:]\s*|$)/, '')
    .trim();
  // A bare "V2.1.0 Changelog", a license line, a heading that is only a version and date ("0.7.0 - 2026-12-19")
  // or one that opens the download steps says nothing about the release.
  const said =
    /^(?:v?\d[\d.]*\s+)?changelog\b/i.test(rest) ||
    /^licensed under\b/i.test(rest) ||
    /^(?:v?\d+(?:\.\d+)*\s*[-\u2013\u2014:]?\s*)?\d{4}-\d{2}-\d{2}$/.test(rest) ||
    /^download(?:s|\b)/i.test(rest)
      ? ''
      : rest;
  const line = said || firstRealLine(newsSection(release.body)) || firstRealLine(release.body);
  return line ? line[0].toUpperCase() + line.slice(1) : '';
}

/**
 * The notes under a "New in 0.16.0" or "What's new" heading. Some release notes open with a warning and the
 * download steps that are the same every time, and keep what changed further down.
 */
function newsSection(body: string): string {
  const lines = body.split('\n');
  const at = lines.findIndex((l) => /^#{1,6}\s+(?:new in\b|what'?s new\b)/i.test(l.trim()));
  return at < 0 ? '' : lines.slice(at + 1).join('\n');
}

/** Lines that open release notes without saying anything about the release itself. */
function isPreamble(line: string): boolean {
  return (
    /^#{1,6}(?:\s|$)/.test(line) || // headings: by now they are known to hold only a name and version
    /^!\[|^\[!\[|^</.test(line) || // images, badges and HTML
    /^\*\*[^*]+(?::\*\*|\*\*:)/.test(line) || // "**Download:** ..." and "**Full Changelog**: ..."
    /^licensed under\b/i.test(line) ||
    /^(?:v?\d[\d.]*\s+)?changelog\b/i.test(line) ||
    /^[^:]{1,40}:\s*\[[^\]]*\]\([^)]*\)\s*$/.test(line) || // "What changed: [CHANGELOG.md](...)", a pointer only
    (line.length <= 40 && /:$/.test(line)) // a label such as "Future plans:"; what follows it is the content
  );
}

/**
 * When the opening says nothing, the first line further down that does: a sentence after an image or a
 * download line ("First release."), or the first point of a list.
 */
function firstRealLine(body: string): string {
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    if (!line || isPreamble(line)) continue;
    const point = line.match(/^(?:[-*]|\d+\.)\s+(.*)$/);
    const text = plainText(point ? point[1] : line);
    // A first sentence of one word is only a label ("Downloads."), so the sentence after it comes along.
    const sentence = text.match(/^(?:\S+[.!?]\s+)?.+?[.!?](?=\s|$)/)?.[0] ?? text;
    // A list point reads as a label, so it loses its full stop; a sentence keeps it.
    return clip(point ? sentence.replace(/[.!?]$/, '') : sentence, 120);
  }
  return '';
}

export interface FeedItem {
  repo: string;
  release: Release;
}

/** Every published release of the given repositories, newest first. */
export function releaseFeed(snapshot: Snapshot, repos: string[]): FeedItem[] {
  return repos
    .flatMap((repo) => published(snapshot.repos[repo]?.releases ?? []).map((release) => ({ repo, release })))
    .sort((a, b) => b.release.publishedAt.localeCompare(a.release.publishedAt));
}

export interface FeedGroup {
  repo: string;
  /** The product's newest release. */
  latest: Release;
  /** Its earlier releases, newest first. */
  older: Release[];
}

/**
 * A feed folded by product: one entry per repository, newest release first, its earlier releases
 * under it. A product that ships several times a day then takes one line, not the whole list.
 * The first group always holds the newest release of all.
 */
export function feedByProduct(feed: FeedItem[]): FeedGroup[] {
  const groups = new Map<string, Release[]>();
  const sorted = [...feed].sort((a, b) => b.release.publishedAt.localeCompare(a.release.publishedAt));
  for (const { repo, release } of sorted) groups.set(repo, [...(groups.get(repo) ?? []), release]);
  return [...groups].map(([repo, [latest, ...older]]) => ({ repo, latest, older }));
}

/**
 * Widths for a before bar and an after bar, as whole percentages of the larger value.
 * A figure that went up gets the longer after bar, and a zero gets no bar at all.
 */
export function barWidths(before: number, after: number): { before: number; after: number } {
  const max = Math.max(before, after);
  if (max <= 0) return { before: 0, after: 0 };
  const width = (v: number) => (v <= 0 ? 0 : Math.max(1, Math.round((v / max) * 100)));
  return { before: width(before), after: width(after) };
}

/** Share of the "before" value that the "after" value takes, as a whole percentage (1 to 100). */
export function ratioPercent(before: number, after: number): number {
  if (before <= 0) return 100;
  return Math.min(100, Math.max(1, Math.round((after / before) * 100)));
}

/** True when a figure moved the wrong way. Every figure on the site so far is smaller-is-better. */
export function isWorse(before: number, after: number, better: 'lower' | 'higher' = 'lower'): boolean {
  return better === 'lower' ? after > before : after < before;
}

/** The change from before to after as a whole percentage, signed: 383.5 to 411.5 is 7. */
export function changePercent(before: number, after: number): number {
  return before === 0 ? 0 : Math.round((after / before - 1) * 100);
}
