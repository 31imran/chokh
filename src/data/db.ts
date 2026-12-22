import Dexie, {type Table} from 'dexie';
import {ALL_BUNDLED_STREAMS, normalizeStreamUrl, type StreamKind} from './bundledStreams';

export interface Progress {titleId: string; position: number; duration: number; updatedAt: number}
export interface MyItem {titleId: string; addedAt: number}
export interface Server {
  id?: number;
  name: string;
  url: string;
  kind: StreamKind;
  addedAt: number;
  group?: 'playlist' | 'bundled-live' | 'jellyfin' | 'known' | 'bundled-ftp' | 'known-ftp' | 'user';
  cat?: string;
  roots?: string[];
  isJellyfin?: boolean;
  isBundled?: boolean;
}
export interface FavChannel {channelId: string}

class DB extends Dexie {
  progress!: Table<Progress, string>;
  mylist!: Table<MyItem, string>;
  servers!: Table<Server, number>;
  favChannels!: Table<FavChannel, string>;
  constructor() {
    super('amarjanala');
    this.version(1).stores({
      progress: 'titleId,updatedAt',
      mylist: 'titleId,addedAt',
      servers: '++id,addedAt',
      favChannels: 'channelId',
    });
  }
}

export const db = new DB();

// Bumped to v2 so existing installs automatically seed all 170 FTP / BDIX media servers.
const SEED_KEY = 'chokh.bundledStreams.v2';
let seedingInFlight: Promise<number> | null = null;

/** Remove duplicate bundled server rows created by concurrent StrictMode mounts. */
async function dedupeBundledServers(): Promise<number> {
  const existing = await db.servers.orderBy('id').toArray();
  const seen = new Set<string>();
  const toDelete: number[] = [];
  for (const s of existing) {
    const key = `${s.kind}::${normalizeStreamUrl(s.url)}`;
    if (seen.has(key)) {
      if (s.isBundled && s.id !== undefined) toDelete.push(s.id);
    } else {
      seen.add(key);
    }
  }
  if (toDelete.length > 0) {
    await db.servers.bulkDelete(toDelete);
  }
  return toDelete.length;
}

/**
 * Seeds the bundled playlists, Live TV portals, Jellyfin servers, known stream URLs,
 * and FTP / BDIX media servers into IndexedDB without duplicating URLs already stored.
 * Guarded against concurrent calls (e.g. React StrictMode double-mount).
 */
export async function seedBundledStreams(force = false): Promise<number> {
  if (seedingInFlight) return seedingInFlight;
  seedingInFlight = (async () => {
    await dedupeBundledServers();
    if (!force && localStorage.getItem(SEED_KEY) === '1') return 0;
    const existing = await db.servers.toArray();
    const seen = new Set(existing.map((s) => `${s.kind}::${normalizeStreamUrl(s.url)}`));
    const now = Date.now();
    const toAdd: Server[] = [];
    ALL_BUNDLED_STREAMS.forEach((item, idx) => {
      const key = `${item.kind}::${normalizeStreamUrl(item.url)}`;
      if (seen.has(key)) return;
      seen.add(key);
      toAdd.push({
        name: item.name,
        url: item.url,
        kind: item.kind,
        group: item.group,
        cat: item.cat,
        roots: item.roots,
        isJellyfin: item.isJellyfin,
        isBundled: true,
        // Keep bundled playlists ordered first when sorting newest-first
        addedAt: now - idx,
      });
    });
    if (toAdd.length > 0) {
      await db.servers.bulkAdd(toAdd);
    }
    localStorage.setItem(SEED_KEY, '1');
    return toAdd.length;
  })().finally(() => {
    seedingInFlight = null;
  });
  return seedingInFlight;
}
