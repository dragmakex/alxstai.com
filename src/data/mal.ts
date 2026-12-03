import { isRecord } from './githubActivity';
import bundled from './mal.json';

export type MalSnapshot = typeof bundled;

function isList(value: unknown, isEntry: (entry: Record<string, unknown>) => boolean) {
  return Array.isArray(value) && value.every(entry => isRecord(entry) && isEntry(entry));
}

// Same hosts scripts/update-mal.py accepts, so a fetched snapshot cannot point links or images elsewhere.
function isLink(value: unknown, host = 'myanimelist.net') {
  return typeof value === 'string' && value.startsWith(`https://${host}/`);
}

export function isMalSnapshot(value: unknown): value is MalSnapshot {
  if (!isRecord(value) || !isRecord(value.hours)) return false;
  if (typeof value.hours.anime !== 'number' || typeof value.hours.manga !== 'number') return false;
  return isList(value.favorites, entry => typeof entry.kind === 'string' && typeof entry.title === 'string' && isLink(entry.url) && isLink(entry.image, 'cdn.myanimelist.net'))
    && isList(value.watching, entry => typeof entry.title === 'string' && isLink(entry.url) && typeof entry.episodes === 'number' && typeof entry.total === 'number')
    && isList(value.activity, entry => typeof entry.title === 'string' && isLink(entry.url) && typeof entry.status === 'string');
}

export const latestMal = (latest: unknown, current: MalSnapshot) => isMalSnapshot(latest) ? latest : current;

export default bundled;
