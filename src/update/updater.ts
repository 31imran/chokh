// In-app updates via GitHub Releases.
//
// Flow: check https://api.github.com/repos/<owner>/<repo>/releases/latest,
// compare the release tag (e.g. "v0.2.0") with APP_VERSION, find the .apk
// asset, then download + install it without leaving the app:
//  - Android (Capacitor): native AppUpdater plugin (DownloadManager +
//    FileProvider install intent) — see
//    android/app/src/main/java/com/imran/amarjanala/AppUpdaterPlugin.java
//  - Web preview: fetch() with streamed progress, then a browser download;
//    if CORS blocks the fetch, falls back to opening the asset URL.
//
// TODO(Imran): set your real GitHub repo below (or in Settings > Updates)
// and publish releases with a signed .apk asset. Every release APK MUST be
// signed with the SAME keystore as the installed app, or Android will
// refuse to install it as an update.
import {Capacitor, registerPlugin, type PluginListenerHandle} from '@capacitor/core';

/** Keep in sync with package.json "version" and android versionName. */
export const APP_VERSION = '0.1.0';

// Real GitHub repo for in-app updates.
export const UPDATE_DEFAULTS = {
  repo: '31imran/chokh',
};

const K = {
  repo: 'update.repo',
  dismissedVersion: 'update.dismissedVersion',
  lastCheckedAt: 'update.lastCheckedAt',
} as const;

export function getRepoSlug(): string {
  return localStorage.getItem(K.repo) || UPDATE_DEFAULTS.repo;
}

export function setRepoSlug(slug: string) {
  localStorage.setItem(K.repo, normalizeRepoSlug(slug));
}

/** Accepts "owner/repo", "https://github.com/owner/repo", ".../repo.git". */
export function normalizeRepoSlug(input: string): string {
  let s = input.trim();
  s = s.replace(/^https?:\/\/(www\.)?github\.com\//i, '');
  s = s.replace(/\.git$/i, '').replace(/\/+$/, '');
  return s;
}

export function isRepoConfigured(slug = getRepoSlug()): boolean {
  return /^[^/\s]+\/[^/\s]+$/.test(slug) && slug !== 'OWNER/REPO';
}

export function getDismissedVersion(): string {
  return localStorage.getItem(K.dismissedVersion) || '';
}

export function dismissVersion(version: string) {
  localStorage.setItem(K.dismissedVersion, version);
}

/** Compare dotted versions ("0.2.0" vs "0.10.1"). Returns 1 / 0 / -1. */
export function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('-')[0].split('.').map(n => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('-')[0].split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d > 0 ? 1 : -1;
  }
  return 0;
}

export interface UpdateInfo {
  version: string;          // e.g. "0.2.0" (tag without leading v)
  tag: string;              // e.g. "v0.2.0"
  name: string;             // release title
  notes: string;            // release notes (markdown, shown as plain text)
  publishedAt: string;
  releaseUrl: string;
  apkUrl: string;           // browser_download_url of the .apk asset
  apkName: string;
  apkSize: number;          // bytes, 0 if unknown
}

export type UpdateCheckResult =
  | {status: 'update'; currentVersion: string; update: UpdateInfo}
  | {status: 'up-to-date'; currentVersion: string; latestVersion: string}
  | {status: 'no-apk'; currentVersion: string; latestVersion: string; releaseUrl: string}
  | {status: 'not-configured'; currentVersion: string}
  | {status: 'error'; currentVersion: string; message: string};

interface GithubAsset {name: string; browser_download_url: string; size: number}
interface GithubRelease {
  tag_name: string; name: string | null; body: string | null;
  html_url: string; published_at: string; assets: GithubAsset[];
}

/** Prefer a release/universal APK over a debug one if several are attached. */
function pickApkAsset(assets: GithubAsset[]): GithubAsset | undefined {
  const apks = assets.filter(a => a.name.toLowerCase().endsWith('.apk'));
  return apks.find(a => /release|universal/i.test(a.name) && !/debug/i.test(a.name))
    || apks.find(a => !/debug/i.test(a.name))
    || apks[0];
}

export async function checkForUpdate(): Promise<UpdateCheckResult> {
  const currentVersion = APP_VERSION;
  const slug = getRepoSlug();
  if (!isRepoConfigured(slug)) return {status: 'not-configured', currentVersion};
  try {
    const res = await fetch(`https://api.github.com/repos/${slug}/releases/latest`, {
      headers: {Accept: 'application/vnd.github+json'},
    });
    if (res.status === 404) {
      return {status: 'error', currentVersion,
        message: `No releases found for ${slug}. Publish a GitHub Release with an .apk asset first.`};
    }
    if (!res.ok) {
      return {status: 'error', currentVersion, message: `GitHub check failed (HTTP ${res.status}).`};
    }
    const rel = (await res.json()) as GithubRelease;
    localStorage.setItem(K.lastCheckedAt, String(Date.now()));
    const latestVersion = rel.tag_name.replace(/^v/i, '');
    if (compareSemver(latestVersion, currentVersion) <= 0) {
      return {status: 'up-to-date', currentVersion, latestVersion};
    }
    const apk = pickApkAsset(rel.assets || []);
    if (!apk) return {status: 'no-apk', currentVersion, latestVersion, releaseUrl: rel.html_url};
    return {
      status: 'update',
      currentVersion,
      update: {
        version: latestVersion,
        tag: rel.tag_name,
        name: rel.name || rel.tag_name,
        notes: rel.body || '',
        publishedAt: rel.published_at,
        releaseUrl: rel.html_url,
        apkUrl: apk.browser_download_url,
        apkName: apk.name,
        apkSize: apk.size || 0,
      },
    };
  } catch {
    return {status: 'error', currentVersion, message: 'Could not reach GitHub. Check your connection.'};
  }
}

// ---- Download + install ----

export interface DownloadProgress {
  /** 0..1, or -1 when total size is unknown. */
  fraction: number;
  downloadedBytes: number;
  totalBytes: number;
  state: 'downloading' | 'installing' | 'done' | 'error';
  message?: string;
}

interface AppUpdaterPlugin {
  downloadAndInstall(options: {url: string; fileName: string}):
    Promise<{started: boolean; needsPermission?: boolean}>;
  addListener(event: 'downloadProgress',
    cb: (p: DownloadProgress) => void): Promise<PluginListenerHandle>;
}

const NativeAppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

/**
 * Download the update APK with progress and start the install.
 * Android: DownloadManager + system install prompt (user confirms there —
 * Android never allows silent installs for sideloaded apps).
 * Web: streamed fetch -> browser download of the .apk file.
 */
export async function downloadAndInstall(
  update: UpdateInfo,
  onProgress: (p: DownloadProgress) => void,
): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    let settled = false;
    let resolveDone!: () => void;
    const done = new Promise<void>(resolve => { resolveDone = resolve; });
    const finish = () => {
      if (!settled) {
        settled = true;
        resolveDone();
      }
    };
    const handle = await NativeAppUpdater.addListener('downloadProgress', (p) => {
      onProgress(p);
      if (p.state === 'installing' || p.state === 'done' || p.state === 'error') {
        finish();
      }
    });
    try {
      const r = await NativeAppUpdater.downloadAndInstall(
        {url: update.apkUrl, fileName: update.apkName});
      if (r.needsPermission) {
        onProgress({fraction: 0, downloadedBytes: 0, totalBytes: update.apkSize,
          state: 'error',
          message: 'Allow "Install unknown apps" for Chokh in the screen that opened, then tap Download again.'});
        finish();
      } else if (!r.started) {
        onProgress({fraction: -1, downloadedBytes: 0, totalBytes: update.apkSize,
          state: 'error',
          message: 'Could not start APK download.'});
        finish();
      }
      await done;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Download failed.';
      onProgress({fraction: -1, downloadedBytes: 0, totalBytes: update.apkSize,
        state: 'error', message: msg});
    } finally {
      await handle.remove().catch(() => {});
    }
    return;
  }

  // Web fallback: stream the APK so we can show real progress.
  try {
    const res = await fetch(update.apkUrl);
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const total = Number(res.headers.get('content-length')) || update.apkSize || 0;
    const reader = res.body.getReader();
    const chunks: BlobPart[] = [];
    let downloaded = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value as BlobPart);
        downloaded += value.byteLength;
        onProgress({fraction: total ? downloaded / total : -1,
          downloadedBytes: downloaded, totalBytes: total, state: 'downloading'});
      }
    }
    const blob = new Blob(chunks, {type: 'application/vnd.android.package-archive'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = update.apkName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
    onProgress({fraction: 1, downloadedBytes: downloaded, totalBytes: total || downloaded,
      state: 'done', message: 'APK downloaded. Open it on your phone to install the update.'});
  } catch {
    // CORS / network blocked the in-app fetch: hand off to the browser.
    window.open(update.apkUrl, '_blank');
    onProgress({fraction: -1, downloadedBytes: 0, totalBytes: update.apkSize,
      state: 'done', message: 'Opened the APK download in your browser.'});
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
