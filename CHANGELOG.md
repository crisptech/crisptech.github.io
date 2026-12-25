# Changelog

## 0.12.0 (2026-12-25)

- New: the Latheport banner and the menu stay at the top of the window while you scroll, on every page. They take 122 px
  on a computer and 102 px on a phone. In a window less than 480 px tall (a phone on its side, or heavy zoom) and with
  very large text they scroll away as before, so the page keeps its room.
- Changed: links to a section, such as "See the software", stop just below the menu instead of under it.
- Changed: on a phone the open Index fills the rest of the screen, and the page behind it keeps its place.

## 0.11.0 (2026-12-24)

- Changed: the games have their own site, games.crisptech.dev: Not a Bug, Farther and the Crisp Jailbreak server. The
  Games section is gone from the home page, and a Games link in the menu and the footer goes there.
- Changed: the home page is lighter: 143.9 KB to load instead of 182.9 KB, in 6 requests instead of 8.
- Fixed: with a large text size set in the browser, the menu ran off the right edge of the window, and on a phone the
  Index button was off the screen. The menu now folds into Index when the text no longer fits.

## 0.10.1 (2026-12-21)

- Changed: Crisp browser now links to its own site, browser.crisptech.dev, instead of its source on GitHub. The
  Download button still gets the zip from GitHub.
- Changed: file sizes are counted the way Windows counts them (1 MB is 1,048,576 bytes), so they match File Explorer
  and browser.crisptech.dev. The files are the same: ChildLock 0.3.0 now reads 411 KB instead of 421 KB. This covers
  the downloads, "What's in this app?" and ChildLock's size chart.

## 0.10.0 (2026-12-21)

- Added: Crisp browser to the software list, with its version, download and "Developer preview" status. It links to
  its source on GitHub until its own site, browser.crisptech.dev, is up. Its row repeats the warning from its release
  notes: do not sign in to real accounts with it yet.
- Added: Duetport, YouTube Music, Spotify and SoundCloud in one Windows window, with its own page at /software/duetport/: what it
  does, what it needs, what it does not do, and a share card.
- Added: Not a Bug, our Roblox game, at the top of Games with its picture: an early test you can play now on Roblox.
- Added: under the Crisp Jailbreak strip, its open source parts, srcds-arm and crisp-jailbreak, with their versions.
  Both now count on Contribute too.
- Changed: Updates shows each project once, with its newest release first and the earlier ones folded under it, so a
  program that ships several times a day no longer fills the page (Crisp browser shipped 13 of the 23 releases since
  Dec 12). The home page's Releases list shows the newest release of four different programs, and "Newest:" now names
  the true newest release (Crisp browser 0.17.1, 21 Dec, instead of Latheport 1.5.3, 5 Dec).
- Changed: the posts from X on the home page now include December's: the Crisp Jailbreak launch, the shop pictures,
  the Crisp browser sandbox and memory posts, and the upstream count.
- Changed: the Crisp Jailbreak strip now mentions the shop and its pictures.
- Changed: About describes Crisp Tech as making Windows apps and games, not only small tools, and says that Duetport
  has an installer and uses your own accounts.
- Fixed: links in copied X posts to the old github.com/puretechteam address now point to github.com/crisptech.
- Fixed: a release whose notes open with only a version and date, or with the download steps, now gets a real summary
  line (Duetport's showed "0.7.0 - 2026-12-19", Crisp browser's "Download and run").
- Fixed: the green and white buttons, every Download among them, now show where keyboard focus is. The cut corner hid
  the focus ring.
- Fixed: outlined buttons (Source, Go home, Follow on X, Try another) have their outline back.
- Fixed: Escape closes the menu on phones and small windows.
- Fixed: code in issue and pull request titles shows as code, not between backticks.
- Fixed: screen readers now hear what each strip under Games is, its status and where its link goes.

## 0.9.0 (2026-12-12)

- Added: a Thank you section on Contribute that names everyone whose pull requests were merged into our software
  and libraries, with how many each, most first (57 pull requests from 23 people at release). Each name
  opens that person's merged pull requests on GitHub. The total also sits in the numbers at the top of the page. The
  daily refresh keeps it current; bots and repositories off the roster are left out.
- Changed: the Crisp Jailbreak strip on the home page says custom maps now download 3.6 times faster, since the server
  moved to a machine of its own.

## 0.8.1 (2026-12-09)

- Changed: Latheport 2.0 icons, 6 of 11 parts done and 1 being built: the Documents icon now has a dashed green
  outline, and the line under the row says "6 of 11 done, 1 being built."
- Fixed: screen readers heard the Latheport 2.0 count twice (from the row and again from the line under it); now
  once.

## 0.8.0 (2026-12-07)

- Added: a Sponsor link in the menu and footer, to a new Sponsor section on About: "Sponsor our developers", with
  the GitHub Sponsors page of the person who builds every app. Every app stays free either way.
- Fixed: between 861 and about 914 px wide the menu ran past the right edge (X was cut off). Below 1100 px the menu
  now closes up, so it fits down to 921 px with Sponsor in it; the Index menu takes over below that.

## 0.7.4 (2026-12-07)

- Added: Crisp Jailbreak, our Counter-Strike: Source jailbreak server, under Games on the home page: one strip that
  links to jailbreak.crisptech.dev and says whether the server is online and how many are playing (read from the
  server's own stats every visit; stats over 30 minutes old only say when they last came in, missing ones show nothing).
- Fixed: keyboard focus was invisible on the cut-corner buttons (Follow on X, Source, Source on GitHub, Go home, the
  phone Index menu); they now show a thick blue border.

## 0.7.3 (2026-12-07)

- Changed: Latheport 2.0 icons, 6 of 11 parts done (the Markdown piece is finished).

## 0.7.2 (2026-12-06)

- Changed: Latheport 2.0 icons, 5 of 11 parts done (the camera piece is finished).

## 0.7.1 (2026-12-06)

- Fixed: a post on X copied into "Lately" linked to puretechteam.github.io, which stopped answering after the
  account rename (404). It now links to crisptech.dev, and any other copied link to the old address does too.

## 0.7.0 (2026-12-06)

- Fixed: the daily refresh stopped after the personal GitHub account was renamed to luciertanner (GitHub refused the
  old name, so 2026-12-06's deploy failed). The upstream counts follow the new name, and Latheport and the four
  libraries link to github.com/crisptech, where they moved.
- Removed: the "Numbers, with their conditions" section on the home page. Each product's page still has its measured
  figures; the About page's "Measured figures" link now goes to the software list.
- New: a row of icons for Latheport 2.0 at the top of "Lately", one per part, filled in when that part is done and
  grayed out while it is left. No words and no dates.

## 0.6.3 (2026-11-28)

- Changed: the upstream section on the home page and the Upstream page now say whose work it is: fixes the person
  behind Crisp Tech sent to other people's projects from their personal GitHub account, with a link to it, instead
  of "we".

## 0.6.2 (2026-11-28)

- New: Latheport has its own site, latheport.crisptech.dev. A slim banner in its orange and dark opens every page and
  goes there, and Latheport in the software list, the newest-release link, the libraries and the About page link to it.
- Changed: with its own site, Latheport takes less room here. The home page drops the list of programs it no longer
  needs, its two figures under Numbers and the "Built from our own parts" section (the libraries keep their own page).
  Its releases, its open issues on the Contribute page and its row in the software list stay. The home page's HTML
  is 9.4 KB gzipped, down from 10.7 KB.
- Changed: `/software/latheport/` forwards to latheport.crisptech.dev, so old links still work.
- Fixed: Locast's status said "In design, no code yet"; it has code, just no release yet. It now says "In development".
- Fixed: tap targets. The X link was 8 px wide on a phone and is now at least 24 px. "All issues on GitHub",
  "How to contribute", "Every release", "All N, by project", "Newest" and the phone's "Download anyway" were 14 to 18 px
  tall and are now 24 px or more, with the layout unchanged. Small targets: 49 to 0 on Contribute and Software; the
  home page keeps only its four upstream rows, which are 893 px wide and spaced 39 px apart.

## 0.6.1 (2026-11-28)

- Changed: links to the software and libraries that moved to the Crisp Tech org on GitHub now point there
  (102 links across the site), and the GitHub link in the menu and on the About page opens the org. Latheport
  and its four libraries are still on the personal account, and their links stay there until they move.
- Fixed: the release data finds each project on the org or the personal account, so a project that moves keeps
  its versions, downloads and issues on the site.
- Fixed: pull requests merged into the org's own projects are no longer counted as upstream work.

## 0.6.0 (2026-11-28)

- Changed: Pure Tech is now Crisp Tech. The site moves to crisptech.dev; the old puretechteam.github.io address
  forwards there. The mark is the old P mirrored, so it reads C and T, in the top bar, the favicon, the load-up
  animation (now five offcuts, one for the gap between the C and the stem) and the link preview cards.
- New: a Contribute page (`/contribute/`, in the menu) lists every open issue on the software and libraries,
  grouped by project, with good first issues marked and links to each project's contributing guide, plus how to
  send a change. Today: 52 open issues, 48 of them good first issues, across 13 projects. The list is read from
  GitHub with the rest of the site's data at every build.
- Fixed: posts from X are read from @crisptechdev, the account's new name. With the old name, the next daily build
  would have dropped all 9 posts.
- 62 tests (was 61).

## 0.5.0 (2026-11-24)

- Changed: merged upstream pull requests are shown by project instead of one long list, so the pages grow with
  the number of projects, not the number of pull requests. The Upstream page opens with the totals (20 merged,
  6 projects, 15 in the last 7 days), then one row per project with a bar to scale; open a row to see its pull
  requests, or follow a link such as `/upstream/#mozilla-sccache`. The 5 newest are listed below. With 20 merged,
  the page is 1,647 px tall at 1,024 px wide (2,110 px before) and 2,173 px on a phone (3,348 px before).
- Changed: the home page's Merged upstream section gives the totals and the 4 projects with the most merges, each
  linking to its place on the Upstream page, instead of the 3 newest pull requests. Home page: 144.8 KB (144.4 KB
  before), still 6 requests with 0 third-party.
- Changed: the site now picks up every merged pull request, not just the first 100 (up to GitHub's search limit of
  1,000).
- Changed: Merged upstream lists 20 pull requests (9 before): 9 more in erkamyaman/rust-anything and 2 in
  mozilla/sccache, merged on 2026-11-24.

## 0.4.1 (2026-11-23)

- Changed: the Games section names the game. Farther is a free browser game about charting an unknown world
  outward from a single campfire. Title, platform and price are filled in as announced on X; the release
  date is still marked ??. The home page loads 144.4 KB (144.3 KB before), still in 6 requests.
- Changed: Merged upstream lists 9 pull requests (5 before). The 4 new ones were merged into
  erkamyaman/rust-anything on 2026-11-23.
- Changed: the newest posts from X: Latheport 2.0 being in the works, lines of code in "What's in this
  app?", and the game's name.

## 0.4.0 (2026-11-23)

- Added: "What's in this app?" now counts lines of code. Drop a project's source folder, or an Electron app
  (it reads the code packed inside `app.asar`), and it shows the lines that are not blank by language, how much
  of it is bundled libraries such as `node_modules`, and how many files are minified. On this site's own source
  it counts 6,210 lines in 54 files, the same as `grep` finds. A compiled program has no source to count, and
  the box says so. As before, everything is read on your PC and the page makes 0 requests while it works.
- Changed: the home page now loads "What's in this app?" the first time it is used, from a 3 KB starter.
  The home page loads 144.3 KB (146.6 KB before) with 4.6 KB of script (9.5 KB before), in 6 requests (5
  before: the starter is its own file) with 0 third-party. Phones never load the tool.
- Changed: the site is built with the current versions of GitHub's own actions (checkout 7, setup-node 7,
  upload-pages-artifact 5, deploy-pages 5). The old ones still targeted Node.js 20, and every daily build
  warned that GitHub had deprecated it.

## 0.3.0 (2026-11-17)

- Added: "What's in this app?" at the top of the home page, with its own "Look inside an app" button beside
  "See the software". Drag a program's folder onto the page and it shows how much of it is the program and how
  much is extra: a bundled web browser, runtimes, translations, codecs, updaters, debug files and licenses,
  with every file listed. Nothing is uploaded. The page reads file names and sizes on your PC and makes 0
  requests while it works. Copy result gives the numbers as text. On a phone it is one line, and the button is
  not shown. The home page loads 146.6 KB (141.4 KB before) with 9.5 KB of script (1.3 KB before, budget
  10 KB), still in 5 requests with 0 third-party. It adds 317 px on a laptop and 161 px on a phone; the "See
  the software" button stays where it was.
- Fixed: on a phone, the download buttons change to "Send link to my PC", but screen readers still heard
  "Download ...". The label now starts with the words on the button. An accessibility scan in phone mode
  found 5 such problems on the home page; it now finds 0 across all 12 pages, dark and light.
- Added: the newest posts from @puretechteam on the home page. Their text is copied in when the site is
  built, so the page still makes 0 third-party requests and sets no cookies. Links in the posts go straight
  to where they point instead of through t.co. The About page says how the posts get here.
- Added: a preview card for every page (1200 x 630), shown when a link to the site is shared on X, Discord
  and elsewhere: one for the home page and one for each program. Before, shared links had no picture.
- Added: a "See the software" button and the newest release in the opening screen. Both are visible without
  scrolling, on a laptop (424 px down) and on a phone (338 px down).
- Changed: releases and X posts now sit side by side in one "Lately" section, and Merged upstream shows the
  3 newest of 5 with a link to all of them. Together with a smaller list of removed programs at the top, this
  takes 403 px off the home page on a laptop and 592 px on a phone.
- Changed: a figure that got worse is no longer drawn in green, which reads as an improvement. Its "after"
  value and bar are white, with the change beside the label (ChildLock's exe size: +7%).
- Changed: on a program page, a tall screenshot sits beside the text instead of below it. ChildLock's page
  had an empty area of 644 x 758 px next to its screenshot; it is gone, and the page is 223 px shorter.
  Wide screenshots now use the full width.
- Fixed: 6 releases had no summary line because their notes open with an image, a download line or a bare
  "Changelog" heading. They now get the first sentence or point after it, such as "First release." for
  ChildLock 0.1.0. No existing summary changed.
- Added: the Games section can show a video. It loads only when someone presses play; until then the page
  carries only its poster. No video is set yet, so the section looks as it did.
- Changed: every link that leaves the site opens in a new tab (232 links on 12 pages). Internal links (256)
  and download buttons (15) work as before, so a download does not leave an empty tab behind. Screen readers
  hear that such a link opens a new tab.
- Changed: a page's own styles are inlined up to 10 KB (was 4 KB), so the home page still loads in 5 requests
  with this release's additions. Without the change it would take 6.

## 0.2.1 (2026-11-15)

- Changed: the ChildLock page is up to date with ChildLock 0.3.0: the new Settings screenshot, the ring in
  cleaning mode, and three figures from its release notes (key events let through on unlock, 4 to 0; slowest
  input callback, 1.6 ms to 0.38 ms; size of the exe, 392.7 KB to 421.4 KB).
- Changed: when a figure goes up, its bars now show that. Both bars are scaled to the larger value, so the
  after bar is the longer one. Before, an increase drew two equal bars.
- Added: the Libraries page says ChildLock is built on puretech-tray for .NET.
- Changed: the software list is ordered by latest release, newest first, on the home page and the Software
  page. It was a fixed order.
- Fixed: releases whose notes open with a label and a list ("New look:" and then points) now get a summary
  line in Latest releases and on the Updates page. ChildLock 0.3.0 and 0.2.0 had none.

## 0.2.0 (2026-11-14)

- Added: a Games section on the home page. We have started making games, and it says so and nothing more:
  no titles, platforms or dates are given.

## 0.1.1 (2026-11-12)

- Fixed: the Libraries page now shows a version for every library. Four of the seven (meshport,
  puretech-tray, puretech-tray for .NET and Pure Tech Player) had none, because they are versioned with a
  git tag and no GitHub release. Versions are now read from tags as well as releases: 7 of 7 shown, was 3 of 7.

## 0.1.0 (2026-11-12)

The first release of the site.

- Added: the home page. It explains what "Nothing extra" means with the 8 programs Latheport no longer
  needs, each linked to the release that dropped it.
- Added: the Software page, listing every current program with its version, download size and release date.
- Added: a page each for Latheport, FrameKeep, ChildLock, Bible Widget and Faraday, with the download, its
  checksum, what the program does, what it needs, its measurements and its limits.
- Added: the Libraries page, with an install line for each of the 7 libraries.
- Added: the Upstream page, listing the 5 pull requests merged into other projects.
- Added: the Updates page and an RSS feed of every release at `/updates.xml`.
- Added: the About page, with links to GitHub, Discord and X.
- Added: on a phone, download buttons offer to send the link to your PC, with the direct download beneath.
- Added: each page's footer reports what it takes to load. Measured at build across 12 pages: 135.6 KB to
  246.3 KB, 5 to 7 requests, 0 third-party requests, no cookies. The home page is 139.7 KB.
- Added: a 1.4 second load-up screen, shown once per visit: a solid block is cut down, piece by piece, to
  the Pure Tech mark. It does not hold the page back, and it is skipped when reduced motion is on.
- Added: a sitemap and a robots file.
- Added: a light theme that follows the system setting.
- Checked: an automated accessibility scan of all 12 pages at desktop and phone widths, in dark and light,
  reports 0 problems (62 before fixes: link labels that did not match their visible text, and install
  commands that could not be scrolled by keyboard).
- Added: publishing to GitHub Pages, rebuilt daily so new releases appear by themselves.
