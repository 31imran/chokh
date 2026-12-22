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
  group?: 'playlist' | 'bundled-live' | 'jellyfin' | 'known' | 'user';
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

const SEED_KEY = 'chokh.bundledStreams.v1';

/**
 * Seeds the bundled playlists, Live TV portals, Jellyfin servers, and known stream URLs
 * into IndexedDB without duplicating URLs already stored.
 * Pass force=true to re-add any missing default links.
 */
export async function seedBundledStreams(force = false): Promise<number> {
  if (!force && localStorage.getItem(SEED_KEY) === '1') return 0;
  const existing = await db.servers.toArray();
  const seen = new Set(existing.map(s => normalizeStreamUrl(s.url)));
  const now = Date.now();
  const toAdd: Server[] = [];
  ALL_BUNDLED_STREAMS.forEach((item, idx) => {
    const norm = normalizeStreamUrl(item.url);
    if (seen.has(norm)) return;
    seen.add(norm);
    toAdd.push({
      name: item.name,
      url: item.url,
      kind: item.kind,
      group: item.group,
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
}
