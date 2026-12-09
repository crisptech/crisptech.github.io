// Latheport 2.0, shown on the home page as a row of icons: filled in when a piece is done, outlined in
// green while it is being built, grayed out while it is left. No words on purpose (the user, 2026-12-06: "no descriptions just hinting icons").
// The list and each status come from the 2.0 roadmap's own session; ask it again before changing them.
// Never hint here: other platforms, casting to a named device, new library names, competitors, or a date.

export interface NextPiece {
  /** For this file only; never shown. */
  name: string;
  done: boolean;
  /** Under way but not done: only for pieces that are obviously being built (the user approved the tag). */
  building?: boolean;
  /** Inner SVG for a 24 x 24 stroked icon. */
  icon: string;
}

export const NEXT_VERSION = '2.0';

export const nextPieces: NextPiece[] = [
  { name: 'player', done: true, icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>' },
  { name: 'tray', done: true, icon: '<rect x="3" y="15" width="18" height="5" rx="1.5"/><path d="M15 17.5h.01M18 17.5h.01M8 11l4-4 4 4"/>' },
  { name: 'colour picker', done: true, icon: '<path d="m13 7 4 4-8.5 8.5H4.5v-4z"/><path d="M15.5 4.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L18 10l-4-4z"/>' },
  { name: '3D without an engine', done: true, icon: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>' },
  { name: 'capture', done: true, icon: '<circle cx="12" cy="10" r="6"/><circle cx="12" cy="10" r="2"/><path d="M8 20h8M12 16v4"/>' },
  { name: 'office documents', done: false, building: true, icon: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h6M9.5 15h6M9.5 18h4"/>' },
  { name: 'disk space', done: false, icon: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/>' },
  { name: 'markdown', done: true, icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9.5 8l-1 8M15.5 8l-1 8M7 10.5h10M6.5 13.5h10"/>' },
  { name: 'sound editor', done: false, icon: '<path d="M4 11v2M7 8v8M10 5v14M13 9v6M16 6.5v11M19 10v4"/>' },
  { name: 'video editor', done: false, icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>' },
  { name: 'photo editor', done: false, icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="1.8"/><path d="m4 18 5.5-5.5 4 4 2.5-2.5L21 19"/>' },
];

/** Done pieces first, then the ones being built, so the row reads like a bar filling up. */
export const nextRow = (pieces: NextPiece[] = nextPieces) => [
  ...pieces.filter((p) => p.done),
  ...pieces.filter((p) => !p.done && p.building),
  ...pieces.filter((p) => !p.done && !p.building),
];
