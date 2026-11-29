// Navigation lists only pages that exist. Add a line here when a page ships.

import { ORG } from './roster.mjs';

export const nav = [
  { label: 'Software', href: '/software/' },
  { label: 'Libraries', href: '/libraries/' },
  { label: 'Upstream', href: '/upstream/' },
  { label: 'Contribute', href: '/contribute/' },
  { label: 'Updates', href: '/updates/' },
  { label: 'About', href: '/about/' },
];

export const external = [
  { label: 'GitHub', href: `https://github.com/${ORG}` },
  { label: 'Discord', href: 'https://discord.gg/dRMRGCG9Fk' },
  { label: 'X', href: 'https://x.com/crisptechdev' },
];
