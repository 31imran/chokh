// Shared auto-loading store for all bundled and user-added M3U playlists.
// Fetches playlists progressively on app launch so Home, Live TV, and Search
// display real stream content immediately without re-fetching between tabs.
import {create} from 'zustand';
import {db} from './db';
import {M3U_PLAYLISTS} from './bundledStreams';
import {fetchM3uPlaylist, type M3uChannel} from './m3u';

export interface PlaylistState {
  name: string;
  url: string;
  status: 'loading' | 'loaded' | 'error';
  channels: M3uChannel[];
  totalFound: number;
  error?: string;
}

interface LiveFeedStore {
  playlists: PlaylistState[];
  allChannels: M3uChannel[];
  bootstrapped: boolean;
  isLoading: boolean;
  lastUpdatedAt: number;
  bootstrap: (force?: boolean) => Promise<void>;
  refreshOne: (url: string, name?: string) => Promise<void>;
}

const DEFAULT_MAX_PER_PLAYLIST = 300;

function mergeAllChannels(playlists: PlaylistState[]): M3uChannel[] {
  const seen = new Set<string>();
  const merged: M3uChannel[] = [];
  for (const p of playlists) {
    if (p.status !== 'loaded') continue;
    for (const c of p.channels) {
      if (seen.has(c.url)) continue;
      seen.add(c.url);
      merged.push(c);
    }
  }
  return merged;
}

async function getSavedPlaylists(): Promise<{name: string; url: string}[]> {
  try {
    const saved = await db.servers.orderBy('addedAt').reverse().toArray();
    const m3us = saved.filter((s) => s.kind === 'M3U');
    if (m3us.length > 0) {
      // Deduplicate by normalized URL
      const seen = new Set<string>();
      const out: {name: string; url: string}[] = [];
      for (const s of m3us) {
        const key = s.url.trim().toLowerCase().replace(/\/+$/, '');
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({name: s.name, url: s.url});
      }
      return out;
    }
  } catch {
    // Fall back to bundled list if IndexedDB is unavailable
  }
  return M3U_PLAYLISTS.map((p) => ({name: p.name, url: p.url}));
}

let inFlightBootstrap: Promise<void> | null = null;

export const useLiveFeed = create<LiveFeedStore>((set, get) => ({
  playlists: M3U_PLAYLISTS.map((p) => ({
    name: p.name,
    url: p.url,
    status: 'loading',
    channels: [],
    totalFound: 0,
  })),
  allChannels: [],
  bootstrapped: false,
  isLoading: false,
  lastUpdatedAt: 0,

  bootstrap: async (force = false) => {
    if (inFlightBootstrap && !force) return inFlightBootstrap;
    if (get().bootstrapped && !force) return;

    const run = (async () => {
      const list = await getSavedPlaylists();
      const initial: PlaylistState[] = list.map((p) => ({
        name: p.name,
        url: p.url,
        status: 'loading',
        channels: [],
        totalFound: 0,
      }));
      set({playlists: initial, bootstrapped: true, isLoading: true});

      await Promise.all(
        list.map(async (p) => {
          const r = await fetchM3uPlaylist(p.url, undefined, DEFAULT_MAX_PER_PLAYLIST);
          const channels: M3uChannel[] = r.channels.map((c) => ({
            ...c,
            sourceName: p.name,
            sourceUrl: p.url,
          }));
          set((state) => {
            const next = state.playlists.map((item) =>
              item.url === p.url
                ? {
                    ...item,
                    status: (r.error ? 'error' : 'loaded') as 'loaded' | 'error',
                    channels,
                    totalFound: r.totalFound,
                    error: r.error,
                  }
                : item,
            );
            return {
              playlists: next,
              allChannels: mergeAllChannels(next),
              lastUpdatedAt: Date.now(),
            };
          });
        }),
      );

      set({isLoading: false, lastUpdatedAt: Date.now()});
    })();

    inFlightBootstrap = run.finally(() => {
      inFlightBootstrap = null;
    });
    return inFlightBootstrap;
  },

  refreshOne: async (url: string, name?: string) => {
    const existing = get().playlists.find((p) => p.url === url);
    const label = name || existing?.name || url;
    set((state) => ({
      playlists: existing
        ? state.playlists.map((p) =>
            p.url === url ? {...p, status: 'loading', error: undefined} : p,
          )
        : [...state.playlists, {name: label, url, status: 'loading', channels: [], totalFound: 0}],
    }));

    const r = await fetchM3uPlaylist(url, undefined, DEFAULT_MAX_PER_PLAYLIST);
    const channels: M3uChannel[] = r.channels.map((c) => ({
      ...c,
      sourceName: label,
      sourceUrl: url,
    }));
    set((state) => {
      const next = state.playlists.map((p) =>
        p.url === url
          ? {
              ...p,
              status: (r.error ? 'error' : 'loaded') as 'loaded' | 'error',
              channels,
              totalFound: r.totalFound,
              error: r.error,
            }
          : p,
      );
      return {
        playlists: next,
        allChannels: mergeAllChannels(next),
        lastUpdatedAt: Date.now(),
      };
    });
  },
}));
