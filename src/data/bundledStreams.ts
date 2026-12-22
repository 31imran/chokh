// Bundled stream playlists, Live TV portals, Jellyfin servers, known stream portals,
// and bundled/known FTP & BDIX media servers.
import {BUNDLED_FTP_ENTRIES, KNOWN_FTP_ENTRIES} from './ftpStreams';

export type StreamKind = 'M3U' | 'LiveTV' | 'Jellyfin' | 'FTP';

export interface BundledStream {
  name: string;
  url: string;
  kind: StreamKind;
  group: 'playlist' | 'bundled-live' | 'jellyfin' | 'known' | 'bundled-ftp' | 'known-ftp';
  cat?: string;
  roots?: string[];
  isJellyfin?: boolean;
}

export const M3U_PLAYLISTS: BundledStream[] = [
  {name: 'Public TV (Bengali)', url: 'https://iptv-org.github.io/iptv/languages/ben.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'Public TV (Bangladesh)', url: 'https://iptv-org.github.io/iptv/countries/bd.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'IPTV-org Global Index', url: 'https://iptv-org.github.io/iptv/index.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'Local ISP IPTV (100.100.100.2)', url: 'http://100.100.100.2/iptv.m3u8', kind: 'M3U', group: 'playlist'},
  {name: 'SkyM3U', url: 'https://go.skym3u.dev/kinqh2.m3u?s=2ecf', kind: 'M3U', group: 'playlist'},
  {name: 'IPTV Network Sports', url: 'https://liljnnprtqwoimmsjuhy.supabase.co/storage/v1/object/public/IPTV-Network/Sports/23-11-26-link-1_D.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'IPTV Network Auto Update', url: 'https://liljnnprtqwoimmsjuhy.supabase.co/storage/v1/object/public/IPTV-Network/Auto%20Update/playlist_two.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'CUETBD BDIX IPTV', url: 'https://raw.githubusercontent.com/cuetbd/bdixiptv/main/bdixiptv.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'SkyM3U Copy (kingofkb)', url: 'https://raw.githubusercontent.com/Mrbotrx/Skym3u-copy/refs/heads/main/IPTVLINKS/kingofkb.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'EITV Live TV', url: 'https://raw.githubusercontent.com/eishakilei-bd08/eitv/refs/heads/main/ltv.m3u', kind: 'M3U', group: 'playlist'},
  {name: 'BDStreamHub Channels', url: 'https://raw.githubusercontent.com/tunnabri-ops/bdstreamhub-admin/refs/heads/main/channels.m3u', kind: 'M3U', group: 'playlist'},
];

export const BUNDLED_LIVE_TV: BundledStream[] = [
  {name: 'Live TV 10.10.10.10', url: 'http://10.10.10.10/', kind: 'LiveTV', group: 'bundled-live'},
  {name: 'Live TV 11.11.11.11', url: 'http://11.11.11.11/', kind: 'LiveTV', group: 'bundled-live'},
  {name: 'Live TV 10.99.99.99', url: 'http://10.99.99.99/', kind: 'LiveTV', group: 'bundled-live'},
  {name: 'Live TV 172.20.5.50', url: 'http://172.20.5.50/', kind: 'LiveTV', group: 'bundled-live'},
  {name: 'Live TV tv.basnetbd.com', url: 'http://tv.basnetbd.com/', kind: 'LiveTV', group: 'bundled-live'},
];

export const JELLYFIN_SERVERS: BundledStream[] = [
  {name: 'Ctgstream (Jellyfin)', url: 'https://ctgstream.com/', kind: 'Jellyfin', group: 'jellyfin'},
  {name: 'Ctgstream www (Jellyfin)', url: 'https://www.ctgstream.com/', kind: 'Jellyfin', group: 'jellyfin'},
];

const KNOWN_STREAM_URLS: string[] = [
  'http://10.16.100.244/livetv.php',
  'http://bciptv.net',
  'http://bdiptv.com',
  'http://bdiptv.net',
  'http://bdiptv.stream',
  'http://bdixtv.info',
  'http://bdixtv.live',
  'http://bdtv.live',
  'http://c1live.com',
  'http://ctgstream.com',
  'http://ctgtv.live',
  'http://dhakaiptv.com',
  'http://dugdugilive.com',
  'http://hdtv.rangdhanu.live',
  'http://iptv.itcnbd.com',
  'http://iptv.ksnetworkbd.com',
  'http://iptv.mcnbd.com',
  'http://khulnatv.live',
  'http://live.bdlan.net',
  'http://live.ctgoz.com',
  'http://live.moviebazar.net',
  'http://livetv.mirpur.online',
  'http://mtv.sports.bdfun.club',
  'http://ok4tv.net',
  'http://otv.ftpbd.net',
  'http://plus.tv.rangdhanu.live',
  'http://roarmediazone.com/live-tv.html',
  'http://streaming.xiddigital.com',
  'http://tv.aliflailabd.com',
  'http://tv.alphamediazone.com',
  'http://tv.anosbd.com',
  'http://tv.ayanmedia.net',
  'http://tv.basnetbd.com',
  'http://tv.ctgoz.com',
  'http://tv.dflix.live',
  'http://tv.dfn.net',
  'http://tv.dfnbd.net',
  'http://tv.ebox.live',
  'http://tv.flashnetbd.net',
  'http://tv.fn-bd.com',
  'http://tv.hitechisp.com/live-tv.html',
  'http://tv.iboxbd.online',
  'http://tv.ihub.live',
  'http://tv.khulnaflix.net',
  'http://tv.linktech.net.bd',
  'http://tv.medialink24.net',
  'http://tv.megaplexbd.com',
  'http://tv.mtbsl.com',
  'http://tv.mymoviebazar.net',
  'http://tv.nagordola.live',
  'http://tv.neobd.net',
  'http://tv.powernetbd.com',
  'http://tv.rangdhanu.live',
  'http://tv.roarzone.info',
  'http://tv.satrong.live',
  'http://tv.sparklinkbd.com',
  'http://tv.tetrasoftbd.com',
  'http://tv.thunderbd.com',
  'http://tv.unifiedcore.net',
  'http://tv2.ebox.live',
  'http://www.amaze-tv.com',
  'http://www.ctgstream.com',
  'http://www.ctgtv.live',
  'https://bdflixlive.com',
  'https://bioscopelive.com',
  'https://gazitv.xyz',
  'https://iptv.jadoodigital.com',
  'https://iptv.ksnetworkbd.com',
  'https://iptv.race.net.bd',
  'https://moon2tv.webs.com',
  'https://tv.nbox.live',
  'https://tv.rangdhanu.live',
  'https://www.mojaloss.stream',
];

function labelFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const path = u.pathname && u.pathname !== '/' ? u.pathname : '';
    return `${u.hostname}${path}`;
  } catch {
    return url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }
}

export function normalizeStreamUrl(url: string): string {
  return url.trim().toLowerCase().replace(/\/+$/, '');
}

const primaryNormSet = new Set(
  [...M3U_PLAYLISTS, ...BUNDLED_LIVE_TV, ...JELLYFIN_SERVERS].map(s => normalizeStreamUrl(s.url))
);

export const KNOWN_STREAM_PORTALS: BundledStream[] = KNOWN_STREAM_URLS
  .filter(url => !primaryNormSet.has(normalizeStreamUrl(url)))
  .map(url => ({
    name: labelFromUrl(url),
    url,
    kind: 'LiveTV' as const,
    group: 'known' as const,
  }));

export const BUNDLED_FTP_SERVERS: BundledStream[] = BUNDLED_FTP_ENTRIES.map(e => ({
  name: e.name,
  url: e.url,
  kind: 'FTP' as const,
  group: 'bundled-ftp' as const,
  cat: e.cat,
  roots: e.roots,
  isJellyfin: e.isJellyfin,
}));

export const KNOWN_FTP_SERVERS: BundledStream[] = KNOWN_FTP_ENTRIES.map(e => ({
  name: e.name,
  url: e.url,
  kind: 'FTP' as const,
  group: 'known-ftp' as const,
  cat: e.cat,
}));

export const ALL_FTP_SERVERS: BundledStream[] = [
  ...BUNDLED_FTP_SERVERS,
  ...KNOWN_FTP_SERVERS,
];

export const ALL_BUNDLED_STREAMS: BundledStream[] = [
  ...M3U_PLAYLISTS,
  ...BUNDLED_LIVE_TV,
  ...JELLYFIN_SERVERS,
  ...KNOWN_STREAM_PORTALS,
  ...BUNDLED_FTP_SERVERS,
  ...KNOWN_FTP_SERVERS,
];
