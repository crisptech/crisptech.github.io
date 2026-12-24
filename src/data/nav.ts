// Navigation lists only pages that exist. Add a line here when a page ships.

import { ORG, PERSONAL } from './roster.mjs';

export const nav = [
  { label: 'Software', href: '/software/' },
  { label: 'Libraries', href: '/libraries/' },
  { label: 'Upstream', href: '/upstream/' },
  { label: 'Contribute', href: '/contribute/' },
  { label: 'Updates', href: '/updates/' },
  { label: 'About', href: '/about/' },
];

// Games have their own site, so the link sits with the outside ones: the sitemap reads only the list above.
export const external = [
  { label: 'Games', href: 'https://games.crisptech.dev/' },
  { label: 'GitHub', href: `https://github.com/${ORG}` },
  { label: 'Discord', href: 'https://discord.gg/dRMRGCG9Fk' },
  { label: 'X', href: 'https://x.com/crisptechdev' },
  { label: 'Sponsor', href: '/about/#sponsor' },
];

// "Sponsor our developers" on the About page. Each person's own Sponsors page; Crisp Tech's page goes above this list
// once GitHub approves it, and the two stay separate (user, 2026-12-07).
export const developers = [
  {
    login: PERSONAL,
    href: `https://github.com/sponsors/${PERSONAL}`,
    about: 'The one person behind Crisp Tech: every app, every library and this site.',
  },
];
