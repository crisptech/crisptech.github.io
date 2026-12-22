// Every link that leaves the site opens in a new tab. It is one rule applied to every page as it is
// rendered (src/middleware.ts), so a link added later cannot be missed. Downloads are left alone: a
// download sent to a new tab only leaves an empty tab behind.

/** The id of the hidden note that tells screen reader users a link opens a new tab. */
export const NEW_TAB_NOTE = 'pt-new-tab';

/** True for an address on another host. Relative links, #anchors and mailto: are not outside. */
export function isOutside(href: string, siteHost: string): boolean {
  const host = href.match(/^(?:https?:)?\/\/([^/?#]+)/i)?.[1];
  return !!host && host.toLowerCase() !== siteHost.toLowerCase();
}

function isDownload(tag: string, href: string): boolean {
  return /\sdata-dl\b|\sdownload\b/i.test(tag) || /\/releases\/download\//i.test(href);
}

/** Adds what a link needs to open in a new tab, keeping any rel or aria-describedby it already has. */
function markTag(tag: string): string {
  const append = (name: string, value: string) => {
    const existing = new RegExp(`\\s${name}=(["'])(.*?)\\1`, 'i');
    if (!existing.test(tag)) return tag.replace(/>$/, ` ${name}="${value}">`);
    return tag.replace(existing, (whole, q: string, v: string) =>
      v.split(/\s+/).includes(value) ? whole : ` ${name}=${q}${`${v} ${value}`.trim()}${q}`,
    );
  };
  tag = append('rel', 'noopener');
  tag = append('aria-describedby', NEW_TAB_NOTE);
  return tag.replace(/>$/, ' target="_blank">');
}

export function markOutsideLinks(html: string, siteHost: string): string {
  let marked = 0;
  const out = html.replace(/<a\b[^>]*>/gi, (tag) => {
    const href = tag.match(/\shref=(["'])(.*?)\1/i)?.[2];
    if (!href || !isOutside(href, siteHost) || isDownload(tag, href) || /\starget=/i.test(tag)) return tag;
    marked += 1;
    return markTag(tag);
  });
  if (marked === 0 || out.includes(`id="${NEW_TAB_NOTE}"`)) return out;
  return out.replace(/<\/body>/i, `<span id="${NEW_TAB_NOTE}" hidden>Opens in a new tab</span></body>`);
}

// Old addresses that no longer answer, and where the same page lives now. puretechteam.github.io
// went dead when the personal account was renamed; posts copied from X still mention it.
const MOVED_HOSTS: Record<string, string> = { 'puretechteam.github.io': 'crisptech.dev' };
// GitHub organisations that were renamed, old name to new.
const MOVED_ORGS: Record<string, string> = { puretechteam: 'crisptech' };

/** The address to link to today: a dead host becomes its new one, keeping path, query and #anchor. */
export function currentAddress(href: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  const host = MOVED_HOSTS[url.hostname];
  if (host) return `https://${host}${url.pathname}${url.search}${url.hash}`;
  // GitHub still redirects the old org (github.com/puretechteam/x answers 301 to crisptech/x, checked
  // 2026-12-20), but a copied post should show where the project lives now.
  const org = url.hostname === 'github.com' && url.pathname.match(/^\/([^/]+)(\/.*)?$/);
  const moved = org && MOVED_ORGS[org[1].toLowerCase()];
  return moved ? `https://github.com/${moved}${org[2] ?? ''}${url.search}${url.hash}` : href;
}
