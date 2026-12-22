// Lightweight M3U / M3U8 playlist parser and fetcher.

export interface M3uChannel {
  id: string;
  name: string;
  url: string;
  group: string;
  logo?: string;
}

function attr(line: string, key: string): string {
  const re = new RegExp(`${key}="([^"]*)"`, 'i');
  const m = line.match(re);
  return m ? m[1].trim() : '';
}

function hashId(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i);
  }
  return `m3u-${(h >>> 0).toString(36)}`;
}

export function parseM3u(text: string): M3uChannel[] {
  const lines = text.split(/\r?\n/);
  const out: M3uChannel[] = [];
  const seen = new Set<string>();
  let pendingName = '';
  let pendingGroup = 'General';
  let pendingLogo = '';

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF')) {
      const commaIdx = line.lastIndexOf(',');
      pendingName = (commaIdx >= 0 ? line.slice(commaIdx + 1) : '').trim()
        || attr(line, 'tvg-name')
        || 'Channel';
      pendingGroup = attr(line, 'group-title') || 'General';
      pendingLogo = attr(line, 'tvg-logo') || '';
      continue;
    }
    if (line.startsWith('#')) continue;
    if (/^https?:\/\//i.test(line)) {
      if (seen.has(line)) {
        pendingName = '';
        pendingGroup = 'General';
        pendingLogo = '';
        continue;
      }
      seen.add(line);
      out.push({
        id: hashId(line),
        name: pendingName || line.split('/').pop() || 'Stream',
        url: line,
        group: pendingGroup || 'General',
        logo: pendingLogo || undefined,
      });
      pendingName = '';
      pendingGroup = 'General';
      pendingLogo = '';
    }
  }
  return out;
}

export async function fetchM3uPlaylist(
  url: string,
  timeoutMs = 15_000,
): Promise<{channels: M3uChannel[]; error?: string}> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {signal: ctrl.signal});
    if (!res.ok) {
      return {channels: [], error: `Playlist HTTP ${res.status}`};
    }
    const text = await res.text();
    if (!text.trim()) {
      return {channels: [], error: 'Playlist is empty.'};
    }
    const channels = parseM3u(text);
    // If it's a single HLS media playlist (.m3u8) with segment lines instead of #EXTINF channels,
    // treat the playlist URL itself as one playable stream.
    if (channels.length === 0 && /#EXTM3U/i.test(text) && /\.m3u8?($|\?)/i.test(url)) {
      return {
        channels: [{id: hashId(url), name: 'Live Stream', url, group: 'Direct'}],
      };
    }
    if (channels.length === 0) {
      return {channels: [], error: 'No playable http(s) stream links found in this playlist.'};
    }
    return {channels};
  } catch (e: unknown) {
    const msg = e instanceof Error && e.name === 'AbortError'
      ? 'Request timed out. ISP/local links only work on that network.'
      : 'Could not load playlist (network/CORS/offline).';
    return {channels: [], error: msg};
  } finally {
    clearTimeout(timer);
  }
}
