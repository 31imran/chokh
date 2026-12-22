// Lightweight M3U / M3U8 playlist parser and fetcher.

export interface M3uChannel {
  id: string;
  name: string;
  url: string;
  group: string;
  logo?: string;
  sourceName?: string;
  sourceUrl?: string;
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

export function isPrivateHostUrl(url: string): boolean {
  try {
    const h = new URL(url).hostname;
    return (
      /^10\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
      /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(h) ||
      /^127\./.test(h) ||
      h === 'localhost'
    );
  } catch {
    return false;
  }
}

export function parseM3u(text: string, maxChannels?: number): M3uChannel[] {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/);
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
      if (!seen.has(line)) {
        seen.add(line);
        out.push({
          id: hashId(line),
          name: pendingName || line.split('/').pop() || 'Stream',
          url: line,
          group: pendingGroup || 'General',
          logo: pendingLogo || undefined,
        });
        if (maxChannels && out.length >= maxChannels) break;
      }
      pendingName = '';
      pendingGroup = 'General';
      pendingLogo = '';
    }
  }
  return out;
}

export async function fetchM3uPlaylist(
  url: string,
  timeoutMs?: number,
  maxChannels?: number,
): Promise<{channels: M3uChannel[]; totalFound: number; error?: string}> {
  const effectiveTimeout = timeoutMs ?? (isPrivateHostUrl(url) ? 3_500 : 12_000);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), effectiveTimeout);
  try {
    const res = await fetch(url, {signal: ctrl.signal});
    if (!res.ok) {
      return {channels: [], totalFound: 0, error: `HTTP ${res.status}`};
    }
    const text = await res.text();
    if (!text.trim()) {
      return {channels: [], totalFound: 0, error: 'Playlist is empty.'};
    }
    const extinfCount = (text.match(/#EXTINF/g) || []).length;
    const channels = parseM3u(text, maxChannels);
    // If it's a single HLS media playlist (.m3u8) with segment lines instead of #EXTINF channels,
    // treat the playlist URL itself as one playable stream.
    if (channels.length === 0 && /#EXTM3U/i.test(text) && /\.m3u8?($|\?)/i.test(url)) {
      return {
        channels: [{id: hashId(url), name: 'Live Stream', url, group: 'Direct'}],
        totalFound: 1,
      };
    }
    if (channels.length === 0) {
      return {channels: [], totalFound: 0, error: 'No playable stream links found.'};
    }
    return {channels, totalFound: Math.max(extinfCount, channels.length)};
  } catch (e: unknown) {
    const msg = e instanceof Error && e.name === 'AbortError'
      ? (isPrivateHostUrl(url) ? 'Local ISP network required' : 'Timed out')
      : (isPrivateHostUrl(url) ? 'Local ISP network required' : 'Unreachable / blocked');
    return {channels: [], totalFound: 0, error: msg};
  } finally {
    clearTimeout(timer);
  }
}
