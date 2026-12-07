// The live line for the game server, read from the stats file its own job writes every 5 minutes
// (crisptech/jailbreak-data, served on this site's host at /jailbreak-data/stats.json).

export const STATS_PATH = '/jailbreak-data/stats.json';

/** Older than this, the file says nothing about now: only when it last came in is shown, as the server's own site does. */
export const STALE_MS = 30 * 60 * 1000;

export interface ServerStatus {
  online: boolean;
  text: string;
}

/** What to show for a stats file, or null when it is missing, malformed or dated in the future. */
export function serverStatus(data: unknown, now: number = Date.now()): ServerStatus | null {
  if (!data || typeof data !== 'object') return null;
  const { updated, server } = data as { updated?: unknown; server?: Record<string, unknown> };
  const at = typeof updated === 'string' ? Date.parse(updated) : NaN;
  if (!Number.isFinite(at) || at - now > 5 * 60 * 1000) return null;
  // Never "offline" from an old file: the job that writes it may be what stopped.
  if (now - at > STALE_MS) return { online: false, text: lastUpdate(now - at) };
  if (!server || typeof server.online !== 'boolean') return null;
  if (!server.online) return { online: false, text: 'Offline right now' };
  const { players, max_players: max } = server;
  if (!Number.isInteger(players) || !Number.isInteger(max) || (players as number) < 0 || (max as number) <= 0) {
    return { online: true, text: 'Online now' };
  }
  return { online: true, text: `Online now · ${players} of ${max} playing` };
}

/** "Last update 45 minutes ago", "Last update 3 hours ago", "Last update 2 days ago". */
export function lastUpdate(ms: number): string {
  const min = Math.floor(ms / 60000);
  const [n, unit] = min < 60 ? [min, 'minute'] : min < 48 * 60 ? [Math.floor(min / 60), 'hour'] : [Math.floor(min / 1440), 'day'];
  return `Last update ${n} ${unit}${n === 1 ? '' : 's'} ago`;
}
