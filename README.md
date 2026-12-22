# Crisp Tech website

The official website for Crisp Tech: independent software for Windows, and games.

The site is static. It is built with [Astro](https://astro.build), ships no client framework, makes no
third-party requests and sets no cookies. Every version, file size and date on it comes from a snapshot of
the public GitHub releases, and every measured figure links to the README or release note it was copied from.

## Pages

| Route | What it is |
|---|---|
| `/` | Home: "What's in this app?", the software list, the games (a strip for each game that is out, such as Not a Bug on Roblox, the Farther teaser, and a strip for the Crisp Jailbreak server with its live online count and its open source parts), merged upstream pull requests counted by project, and "Lately": a row of icons for Latheport 2.0 (filled in when a part is done, outlined while it is being built, from `src/data/next.ts`), then the newest release of each of the four most recently updated programs beside the newest posts on X. The "Newest:" line under the heading is the newest release of all. Measured figures live on each product's page. Every page opens with a slim banner pointing to Latheport's own site, latheport.crisptech.dev |
| `/software/` | Every current program with its version, download size (counted in 1024s, as Windows shows it) and release date (and its status, such as "Developer preview", and any warning from its release notes, where it has one) |
| `/software/<name>/` | One page per program that has no site of its own (FrameKeep, ChildLock, Bible Widget, Faraday, Duetport): download, checksum, what it does, what it needs, measurements, limits. Latheport and Crisp browser link to their own sites instead, latheport.crisptech.dev and browser.crisptech.dev |
| `/libraries/` | The open-source libraries, with install lines |
| `/upstream/` | Pull requests from the personal account that were merged into projects Crisp Tech does not own, credited to the person behind Crisp Tech: totals, one row per project that opens to its pull requests, and the 5 newest |
| `/contribute/` | Every open issue on the software, libraries and game server parts, grouped by project, good first issues marked; a thank-you list of everyone whose pull requests were merged into them, with how many each; and how to send a change |
| `/updates/` | Every release, one entry per project with its newest release first and the earlier ones folded under it (so a program that ships several times a day takes one line), with an RSS feed of every release at `/updates.xml` |
| `/about/` | How Crisp Tech builds, where to find it, who to sponsor (`developers` in `src/data/nav.ts`; Crisp Tech's own Sponsors page goes there once GitHub approves it), and how this site works |
| `/sitemap.xml`, `/robots.txt` | For search engines |

## Requirements

- Node.js 22.12 or newer (developed on 24)
- npm

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Build to `dist/`, then measure every page and fail if a budget is broken |
| `npm run preview` | Serve the built site locally |
| `npm test` | Run the tests |
| `npm run snapshot` | Refresh `src/data/snapshot.json` from the GitHub API |
| `npm run posts` | Refresh `src/data/x-posts.json`, the text of the posts listed in `src/data/x.mjs` |
| `node scripts/make-cards.mjs` | Make the preview cards in `public/cards/` that show when a page is shared. Needs Edge or Chrome. Run it when a program's name, tagline or fact changes, or a program is added |
| `node scripts/encode-video.mjs <file> [name]` | Encode a video for the site (H.264 MP4 and a WebP poster in `public/media/`) and print the entry for `src/data/games.ts`. Needs ffmpeg |
| `npm run check-links` | Check every internal link in the built site (add `-- --external` to request outside links too) |

Astro's usage telemetry is switched off for every command (see `scripts/astro.mjs`).

## How content gets on the site

- **What appears:** only repositories named in `src/data/roster.mjs`: `SOFTWARE_REPOS` (the programs),
  `LIBRARY_REPOS` and `SERVER_REPOS` (the open source parts of the game server, srcds-arm and crisp-jailbreak, which
  count on Updates and Contribute but are not listed as software). Nothing else is shown. Each one is read
  from the `crisptech` org, or from the personal account if it is not there, so a repository that moves needs no
  change for the snapshot. Links on the pages follow `ON_PERSONAL` in the same file: take a name off it when that
  repository moves to the org.
- **Versions, sizes, dates, checksums:** `src/data/snapshot.json`, written by `npm run snapshot`. A normal
  build reads the snapshot and needs no network. A version is the newest of a repository's published
  releases and its version tags, so a library that is tagged but has no GitHub release still shows one.
- **Words and measured figures:** `src/data/products.ts`, `src/data/pages.ts` and `src/data/libraries.ts`. Each figure
  carries the link it came from. A product with `site` links to its own website; `page: true` gives it a page here
  from `src/data/pages.ts`.
- **Release summaries:** the line beside each release is taken from its notes (`releaseSummary` in `src/lib/data.ts`):
  the opening heading or sentence without the name and version. A heading that is only a version and date, or the
  download steps, is skipped, and notes that keep their news under a "New in 0.16.0" or "What's new" heading use the
  first point there.
- **Merged upstream:** pull requests by the personal account (`PERSONAL` in `src/data/roster.mjs`) that were
  merged into a repository neither account owns. Open and unmerged ones never appear. They are grouped by project, so the home page and `/upstream/` grow
  by one row per project, not per pull request; `/upstream/#owner-repo` (for example `#mozilla-sccache`) opens
  that project's list. The snapshot reads up to 1,000 of them (GitHub search's limit), 100 a page.
- **Thank you list:** pull requests to the org's repositories by anyone but the personal account, merged, read by
  `npm run snapshot` into `community` in the snapshot. Bots and repositories not on the roster are left out. The
  Contribute page counts them per person, and each name links to a GitHub search over just the repositories counted,
  so the link and the number agree.
- **Preview cards:** `public/cards/<page>.png`, 1200 x 630, one for the home page and one per program page,
  made by `scripts/make-cards.mjs` from the names, taglines and facts in `src/data/products.ts`. They carry no
  version or date, so a new release never makes one stale. Visitors never load them; only sites a link is
  shared on do.
- **Posts on X:** the posts listed in `src/data/x.mjs`. `npm run posts` copies their text from X's public
  oEmbed endpoint (no account or key) into `src/data/x-posts.json`, and the home page shows the newest two
  in the site's own type. Visitors load nothing from X. Short t.co links are replaced with where they lead,
  and emoji and the hashtags a post ends on are left out. A link to an address that no longer answers
  (puretechteam.github.io) points to the same page on crisptech.dev instead (`MOVED_HOSTS` in
  `src/lib/links.ts`), and a link to the renamed GitHub org (github.com/puretechteam/...) points to
  github.com/crisptech/... (`MOVED_ORGS`). A post deleted on X drops off at the next build;
  if X does not answer, the stored copy is kept. To show a new post, add the number at the end of its link
  to `src/data/x.mjs`.
- **Games:** `src/data/games.ts`. `liveGames` are the games that are out, each one strip at the top of the
  section that links to where it is played, with words copied from the game's own public page (Not a Bug: its
  Roblox listing), its `status` (such as "Early test") and a picture once there is a final one (`image`, null until
  then).
  `game` holds what has been announced about the next game (title, platform,
  price, release), word for word; a fact that has not been announced is `null` and shows as "??".
  `gamesVideo` is the video. While it is empty the Games section shows the "??" block. A video plays only
  when pressed (`preload="none"`), so the page carries just its poster image until then.
  `server` is the game server we run (Crisp Jailbreak): one strip under the teaser links to its own site and shows
  "Online now · N of 32 playing" or "Offline right now" from `/jailbreak-data/stats.json` (same host, written by the
  server's job every 5 minutes; `src/lib/jailbreak.ts`). Over 30 minutes old it only says "Last update N hours ago",
  as the server's own site does; missing, nothing shows. A screen reader hears the name as the link.
  The raw game address never goes on this site (a test checks). `serverParts` lists the open source parts the
  server runs on; a line under the strip links to each with its newest version from the snapshot.

Set `GITHUB_TOKEN` when running `npm run snapshot` if you hit the anonymous rate limit. It is optional.

## Publishing

The site is set up for GitHub Pages, which is free for public repositories. `.github/workflows/deploy.yml`
refreshes the release data and the X posts, runs the tests, builds, and publishes `dist/`. It runs on every push to `main`,
once a day, and by hand from the Actions tab, so a new release of any program shows up without touching
this repository.

The address is set in one place: `site` in `astro.config.mjs`. The workflow expects the site at the root of
its address (a repository named `crisptech.github.io`, or a custom domain; this site uses
`crisptech.dev`, set in `public/CNAME`).

## Page budgets

`npm run build` measures what a browser loads for each page (text files counted gzipped) and writes the
result into that page's footer. The build fails if:

- the home page loads more than 200 KB,
- any page has more than 10 KB of script,
- any page makes a third-party request or touches `document.cookie`.

A video counts its poster. The video file counts too unless it is set to load only when played. In the same
way, code a page fetches only when it is used (the "What's in this app?" tool) is not counted.

## Load-up screen

The first page of a visit opens with a 1.4 second screen (`src/components/Intro.astro`), with no words: a
solid block appears, four pieces are cut away from it, and what is left is the mark, which then takes its
color. The screen cuts away diagonally. It plays once per browser session.
The page loads underneath at full speed and clicks pass through. It does not appear without JavaScript or
when the visitor has reduced motion switched on. Add `?intro` to any address to watch it again.

## What's in this app?

The box at the top of the home page (`src/components/AppScan.astro`). Drag a program's folder onto the page,
or press **Choose a folder** (or **Look inside an app** in the opening screen, which opens the same folder
dialog; without JavaScript it is a link to the box). The box shows how much of the folder is the program itself and how much is
extra: a bundled web browser (Electron, CEF or Chromium), runtimes (.NET, Java, Python, Qt, Visual C++),
translations, video and audio codecs, updaters and crash reporters, debug files, and licenses. Each line opens
to list its files. Below that it counts the lines of code in the folder. **Copy result** puts the numbers on the
clipboard as plain text.

- **Private by design:** everything is read in the page, on the visitor's PC, and nothing is sent anywhere. The
  page makes no request while it works. Sorting uses file names and sizes only; the line count reads source files.
- **The rules:** `src/lib/appscan.ts`, one table of file-name patterns where the first match wins. Anything
  no rule matches counts as the program itself. Browser and Qt files count only when the engine or Qt itself is
  in the folder, so an app's own `styles` folder is not mistaken for Qt. The tests in `tests/appscan.test.ts`
  cover each kind of app. The rules were checked against four installed programs: Edge, Unity Hub, OBS Studio
  and Notepad++.
- **Lines of code:** `src/lib/loc.ts` counts the lines that are not blank in each source file, by extension
  (data and docs such as JSON, XML and Markdown are not code), including the code an Electron app packs into
  `resources/app.asar`. It says how much of it is bundled libraries (`node_modules`, `vendor`, `site-packages`
  and the like) and how many files are minified, whose line count says little. It skips `.git`, license texts,
  and files that only share an extension with code (a `.ts` video segment, a Qt `.ts` translation). It stops
  after reading 300 MB. A compiled program has no source to count, and the box says so. Tests:
  `tests/loc.test.ts`.
- **Loaded on first use:** the home page carries only a 3 KB starter. The tool itself (`src/lib/scan-ui.ts` with
  the rules and the counter, 12.7 KB) comes from this site the first time a file is dragged over the page or a
  button is pointed at. Phones never load it.
- **The button** uses a folder input rather than the newer folder picker: Chrome and Edge's picker refuses
  everything in Program Files and AppData, which is where programs are installed. Chrome words the folder
  input's prompt as an upload, so the box says that nothing leaves the PC.
- **On a phone** there is nothing to drop, so the box shows one line instead and the opening-screen button is
  hidden. The phone check (touch and not
  Windows) runs in `Base.astro` before the first paint and sets `is-phone` on `<html>`.

## Links that leave the site

Every link to another site opens in a new tab. `src/middleware.ts` applies one rule to every page as it is
rendered, in the dev server and the build alike, so a new link needs nothing extra. Download buttons
(`data-dl`, or a GitHub release download) are left alone. Each marked link points screen readers at one
hidden "Opens in a new tab" note on the page.

## Design

Three motifs, each with one meaning:

- **Strike:** a green line through a word means "removed".
- **Blue and green:** blue is before, green is after. Bars are drawn to scale. A figure that got worse
  is drawn in white instead of green, with its change beside the label, so green always means better.
- **Cut:** one 45 degree corner on buttons and panels, taken from the mark.

Type is Archivo and Martian Mono, both under the SIL Open Font License and served from the site itself.
