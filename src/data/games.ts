// The games section. Nothing here is guessed: a field stays empty until there is a real answer.

export interface GamesVideo {
  /** Under public/, as scripts/encode-video.mjs writes it, e.g. '/media/games-teaser.mp4'. */
  src: string;
  /** The still shown before play, e.g. '/media/games-teaser.webp'. */
  poster: string;
  width: number;
  height: number;
  /** What the video shows, for people who cannot see it. */
  label: string;
}

/** The first look, once there is one. Until then the section shows the uncut block. */
export const gamesVideo: GamesVideo | null = null;

/**
 * What has been said about the game, word for word from the announcement on X (2026-11-23, post
 * 2124802882373329207). A fact that has not been announced is null and shows as ??.
 */
export const game = {
  title: 'Farther',
  about: 'A free browser game about charting an unknown world outward from a single campfire.',
  status: 'The first edition is still being drawn.',
  facts: [
    ['Title', 'Farther'],
    ['Platform', 'Browser'],
    ['Price', 'Free'],
    ['Release', null],
  ] as [string, string | null][],
};

/**
 * Games that are out and can be played now. Words are copied from each game's own public page; the Roblox
 * listing for Not a Bug was read on 2026-12-20 (universe 10790890755, place 132688052228363).
 */
export interface LiveGame {
  name: string;
  platform: string;
  /** The first line of the game's own description. */
  about: string;
  /** One countable fact, word for word from the same description. */
  fact: string;
  href: string;
  host: string;
  /** Where it stands, shown beside the platform, e.g. 'Early test'. */
  status: string;
  /** A picture under public/, e.g. '/media/not-a-bug.webp'. Null until there is a final one. */
  image: { src: string; alt: string; width: number; height: number } | null;
}

export const liveGames: LiveGame[] = [
  {
    name: 'Not a Bug',
    platform: 'Roblox',
    about: 'Your testers are playing a badly made coin game. You decide which bugs to leave in.',
    fact: '58 bugs to find and combine',
    href: 'https://www.roblox.com/games/132688052228363',
    host: 'roblox.com',
    // From the game's own listing text: "This is an early test."
    status: 'Early test',
    // The main picture on its Roblox page (seen there 2026-12-20), scaled from 1920 x 1080.
    image: {
      src: '/media/not-a-bug.webp',
      alt: 'The Not a Bug title over its yellow, blocky testers jumping among giant coins',
      width: 768,
      height: 432,
    },
  },
];

/** The game server we run. Words match its own site (jailbreak.crisptech.dev) and the shop post on X (2134195041572913658). */
export const server = {
  name: 'Crisp Jailbreak',
  about:
    "Our Counter-Strike: Source jailbreak server. Wardens with lasers, a last-guard rule, reports with evidence. Spend Smokes on tags, colours, knives and more. In the shop, knives, skins, hats and grenades have pictures.",
  host: 'jailbreak.crisptech.dev',
  href: 'https://jailbreak.crisptech.dev/',
};

/**
 * The open source parts the server runs on. Each is on the roster (SERVER_REPOS); the line under the strip
 * shows its newest version from the snapshot.
 */
export const serverParts = [{ repo: 'srcds-arm' }, { repo: 'crisp-jailbreak' }];
