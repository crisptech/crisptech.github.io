// Curated content. Every figure here is copied from a README or release note
// and carries the link it came from. Versions, sizes and dates are not typed
// here: they come from the GitHub snapshot.

import { repoUrl } from './roster.mjs';

export interface Product {
  slug: string;
  repo: string;
  name: string;
  tagline: string;
  /** One measured or countable fact, shown under the tagline. */
  fact?: string;
  /** True when the site has its own page for it. */
  page: boolean;
  /** Its own website. Links to the product go there instead of a page here. */
  site?: string;
  /** Shown in place of a version when nothing has been released, and beside the version when there is one. */
  status?: string;
  /** What its own release notes tell people not to do yet. Shown above the download, and read out with it. */
  warning?: string;
}

export const products: Product[] = [
  {
    slug: 'latheport',
    repo: 'Latheport',
    name: 'Latheport',
    tagline: 'Convert, compress, edit or extract any file.',
    fact: 'Every result is reopened and checked against the original',
    page: false,
    site: 'https://latheport.crisptech.dev/',
  },
  {
    slug: 'framekeep',
    repo: 'framekeep',
    name: 'FrameKeep',
    tagline: 'A low-power, tiny-file screen and camera recorder.',
    fact: '38 MB of RAM while idle in the tray',
    page: true,
  },
  {
    slug: 'childlock',
    repo: 'childlock',
    name: 'ChildLock',
    tagline: 'Lock your keyboard and mouse with one shortcut.',
    fact: '1,000,000 random key presses, 0 unlocks',
    page: true,
  },
  {
    slug: 'bible-widget',
    repo: 'bible-widget',
    name: 'Bible Widget',
    tagline: 'A Bible verse widget for the Windows desktop.',
    fact: '34 translations in 27 languages',
    page: true,
  },
  {
    slug: 'faraday',
    repo: 'project-faraday',
    name: 'Faraday',
    tagline: 'An offline-first password vault.',
    fact: 'Argon2id and AES-256-GCM, no network calls',
    page: true,
  },
  {
    // Tagline and fact: https://github.com/crisptech/crisp-browser#readme (opening line and the security table).
    slug: 'crisp-browser',
    repo: 'crisp-browser',
    name: 'Crisp browser',
    tagline: 'A low-memory, zero-telemetry browser for Windows.',
    fact: 'Connections when idle: 0 in 5 minutes',
    page: false,
    // Its own site, browser.crisptech.dev, is being built and does not resolve yet (checked 2026-12-20).
    // Until it is live the link goes to the repository. Change this line to 'https://browser.crisptech.dev/' then.
    site: 'https://github.com/crisptech/crisp-browser',
    status: 'Developer preview',
    // The opening of its release notes and README (0.16.0). Keep it until they no longer say so.
    warning: 'Do not sign in to real accounts with this release, or enter passwords, bank or card details.',
  },
  {
    // Tagline and fact: https://github.com/crisptech/duetport#readme (opening line and the Privacy section).
    slug: 'duetport',
    repo: 'duetport',
    name: 'Duetport',
    tagline: 'Your YouTube Music, Spotify and SoundCloud accounts in one Windows window.',
    fact: 'Duetport itself makes only two kinds of requests',
    page: true,
  },
  {
    slug: 'locast',
    repo: 'Locast',
    name: 'Locast',
    tagline: 'Local-first watch-together media sharing.',
    page: false,
    status: 'In development',
  },
];

export interface Removed {
  name: string;
  /** Latheport version whose release notes record the removal. */
  version: string;
  /** What it used to cost, in the release notes' own words. */
  weight?: string;
}

/** Programs Latheport used to need. Each entry is a line in that version's release notes. */
export const ledger: Removed[] = [
  { name: 'Blender', version: '1.2.0', weight: '1 GB install' },
  { name: 'Calibre', version: '1.2.0', weight: '666.5 MB install' },
  { name: '7-Zip', version: '1.3.0' },
  { name: 'PyMuPDF', version: '1.3.0', weight: '37.7 MB' },
  { name: 'ImageMagick', version: '1.4.0' },
  { name: 'Pandoc', version: '1.4.0' },
  { name: 'DjVuLibre', version: '1.4.0' },
  { name: 'Ghostscript', version: '1.5.0', weight: '24 MB' },
];

/** `note` is the plain word ("version"), `ref` is what it points at ("1.5.0") and takes the value's color. */
export interface MeasureValue {
  value: number;
  text: string;
  note: string;
  ref?: string;
}

export interface Measure {
  id: string;
  product: string;
  label: string;
  before?: MeasureValue;
  after: MeasureValue;
  conditions: string;
  source: { label: string; url: string };
}

export const measures: Measure[] = [
  {
    id: 'tray',
    product: 'FrameKeep',
    label: 'Memory while idle in the tray',
    before: { value: 68, text: '68 MB', note: 'version', ref: '3.0.0' },
    after: { value: 38, text: '38 MB', note: 'version', ref: '3.1.0' },
    conditions:
      'FrameKeep 3.0.0 against 3.1.0 on the same PC, with the same FFmpeg and the same 120-second desktop sample. In the same test it went from 90 wake-ups a second to 3. The raw data and how to reproduce it are in the repository.',
    source: { label: 'FrameKeep performance notes', url: `${repoUrl('framekeep')}/blob/main/docs/perf/README.md` },
  },
  {
    id: 'recording',
    product: 'FrameKeep',
    label: 'An hour of screen recording',
    before: { value: 74, text: '74 MB', note: 'H.264, as in', ref: 'version 2' },
    after: { value: 21, text: '21 MB', note: 'H.266, the', ref: 'Ultra format' },
    conditions:
      'A 30-second desktop sample (code editor, terminal and a web app), 1080p downscaled to 960 by 540 at 5 FPS, Balanced quality, on an i5-12600K. Both score 97.0 on VMAF, so the picture quality is the same. Games and video need far more.',
    source: { label: 'FrameKeep README, How small?', url: `${repoUrl('framekeep')}#how-small` },
  },
];


/** Where a link to a product goes: its own site, else its page here, else its repository. */
export function productHref(p: Product, repoUrl: string): string {
  return p.site ?? (p.page ? `/software/${p.slug}/` : repoUrl);
}
