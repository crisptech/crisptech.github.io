// The curated roster. A repository appears on the site only if it is named here.
// Anything not listed (older experiments, paused projects, forks) stays off the site.

// The org that owns the software and libraries.
export const ORG = 'crisptech';

// The personal account. Its merged pull requests to other people's projects fill the Upstream page.
// Change this line if the account is renamed.
export const PERSONAL = 'luciertanner';

// The snapshot looks for each repository under these owners in turn, so a move needs no change there.
export const OWNERS = [ORG, PERSONAL];

// Repositories still on the personal account. Take a name off when its repository moves to the org.
// All of them moved to the org by 2026-12-06.
export const ON_PERSONAL = [];

export const ownerOf = (repo) => (ON_PERSONAL.includes(repo) ? PERSONAL : ORG);
export const repoUrl = (repo) => `https://github.com/${ownerOf(repo)}/${repo}`;

export const SOFTWARE_REPOS = [
  'Latheport',
  'framekeep',
  'childlock',
  'bible-widget',
  'project-faraday',
  'Locast',
  'crisp-browser',
  'duetport',
];

export const LIBRARY_REPOS = [
  'packport',
  'bookport',
  'pixport',
  'meshport',
  'puretech-tray',
  'puretech-tray-dotnet',
  'puretech-player',
];

// The open source parts of the game server we run (Crisp Jailbreak, on games.crisptech.dev). Their releases and issues
// count on Updates and Contribute, but they are not apps, so the Software list and the home page leave them out.
export const SERVER_REPOS = ['srcds-arm', 'crisp-jailbreak'];

export const ROSTER_REPOS = [...SOFTWARE_REPOS, ...LIBRARY_REPOS, ...SERVER_REPOS];
