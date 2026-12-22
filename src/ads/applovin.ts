// AppLovin MAX ads — scaffold / bridge stub.
//
// Why a stub? As of Dec 2026 there is no maintained AppLovin MAX plugin on
// npm for Capacitor (AppLovin's official plugin is for Cordova:
// `cordova-plugin-applovin-max`). So this file defines the TypeScript
// interface the app uses, talks to a native Capacitor plugin named
// "AppLovinMax" on Android (see
// android/app/src/main/java/com/imran/amarjanala/AppLovinMaxPlugin.java,
// currently a stub), and falls back to clearly-labelled placeholder ads
// in the web/browser preview.
//
// TODO(Imran): create an AppLovin account, create the app + ad units,
// then paste the SDK key and ad unit IDs in Settings > Ads (stored only
// on this device) or fill the defaults below. No real IDs are bundled.
import {Capacitor, registerPlugin} from '@capacitor/core';

export interface AppLovinMaxPlugin {
  initialize(options: {sdkKey: string; testMode: boolean}): Promise<{initialized: boolean; stub?: boolean}>;
  showBanner(options: {adUnitId: string}): Promise<{shown: boolean; stub?: boolean}>;
  hideBanner(): Promise<void>;
  showInterstitial(options: {adUnitId: string}): Promise<{shown: boolean; stub?: boolean}>;
  showRewarded(options: {adUnitId: string}): Promise<{shown: boolean; rewarded?: boolean; stub?: boolean}>;
}

const NativeAppLovinMax = registerPlugin<AppLovinMaxPlugin>('AppLovinMax');

// ---- Config (localStorage; editable in Settings > Ads) ----
const K = {
  enabled: 'ads.enabled',
  sdkKey: 'ads.sdkKey',
  bannerUnit: 'ads.bannerUnitId',
  interstitialUnit: 'ads.interstitialUnitId',
  rewardedUnit: 'ads.rewardedUnitId',
  testMode: 'ads.testMode',
  lastInterstitial: 'ads.lastInterstitialAt',
} as const;

// TODO: paste real values here once the AppLovin account exists,
// or enter them in Settings > Ads. Empty = placeholder/test ads only.
export const AD_DEFAULTS = {
  sdkKey: '', // TODO: AppLovin SDK key
  bannerUnitId: '', // TODO: MAX banner ad unit ID
  interstitialUnitId: '', // TODO: MAX interstitial ad unit ID
  rewardedUnitId: '', // TODO: MAX rewarded ad unit ID
};

export interface AdsConfig {
  enabled: boolean;
  sdkKey: string;
  bannerUnitId: string;
  interstitialUnitId: string;
  rewardedUnitId: string;
  testMode: boolean;
}

export function getAdsConfig(): AdsConfig {
  return {
    enabled: localStorage.getItem(K.enabled) !== '0', // default ON (placeholder)
    sdkKey: localStorage.getItem(K.sdkKey) || AD_DEFAULTS.sdkKey,
    bannerUnitId: localStorage.getItem(K.bannerUnit) || AD_DEFAULTS.bannerUnitId,
    interstitialUnitId: localStorage.getItem(K.interstitialUnit) || AD_DEFAULTS.interstitialUnitId,
    rewardedUnitId: localStorage.getItem(K.rewardedUnit) || AD_DEFAULTS.rewardedUnitId,
    testMode: localStorage.getItem(K.testMode) !== '0', // default ON until launch
  };
}

export function setAdsConfig(patch: Partial<AdsConfig>) {
  if (patch.enabled !== undefined) localStorage.setItem(K.enabled, patch.enabled ? '1' : '0');
  if (patch.sdkKey !== undefined) localStorage.setItem(K.sdkKey, patch.sdkKey.trim());
  if (patch.bannerUnitId !== undefined) localStorage.setItem(K.bannerUnit, patch.bannerUnitId.trim());
  if (patch.interstitialUnitId !== undefined) localStorage.setItem(K.interstitialUnit, patch.interstitialUnitId.trim());
  if (patch.rewardedUnitId !== undefined) localStorage.setItem(K.rewardedUnit, patch.rewardedUnitId.trim());
  if (patch.testMode !== undefined) localStorage.setItem(K.testMode, patch.testMode ? '1' : '0');
}

const isNative = () => Capacitor.isNativePlatform();
let initialized = false;

export async function initializeAds(): Promise<void> {
  const cfg = getAdsConfig();
  if (!cfg.enabled || initialized) return;
  if (isNative() && cfg.sdkKey) {
    try {
      await NativeAppLovinMax.initialize({sdkKey: cfg.sdkKey, testMode: cfg.testMode});
      initialized = true;
      return;
    } catch (e) {
      console.warn('[ads] native AppLovinMax initialize failed, using placeholder', e);
    }
  }
  // Web preview / no SDK key yet: placeholder mode.
  console.info('[ads] AppLovin MAX placeholder mode (testMode=%s, sdkKey %s)',
    cfg.testMode, cfg.sdkKey ? 'set' : 'missing — add it in Settings > Ads');
  initialized = true;
}

export async function showBanner(): Promise<void> {
  const cfg = getAdsConfig();
  if (!cfg.enabled) return;
  await initializeAds();
  if (isNative() && cfg.bannerUnitId) {
    try { await NativeAppLovinMax.showBanner({adUnitId: cfg.bannerUnitId}); } catch { /* placeholder div stays */ }
  }
  // On web the <AdBanner/> placeholder div in App.tsx is the banner.
}

export async function hideBanner(): Promise<void> {
  if (isNative()) {
    try { await NativeAppLovinMax.hideBanner(); } catch { /* no-op */ }
  }
}

// Full-screen placeholder used on web (and until the native SDK is wired).
function placeholderFullscreen(kind: 'Interstitial' | 'Rewarded', seconds: number): Promise<boolean> {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', `Test ${kind} ad placeholder`);
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.92);display:grid;place-items:center;color:#fff;text-align:center;padding:24px;font-family:inherit';
    overlay.innerHTML = `
      <div>
        <div style="font-size:12px;letter-spacing:.12em;opacity:.6">APPLOVIN MAX · TEST MODE</div>
        <div style="font-size:28px;font-weight:800;margin:12px 0">${kind} Ad Placeholder</div>
        <p style="opacity:.75;max-width:320px;margin:0 auto">Real ads appear after the AppLovin SDK key + ad unit IDs are added in Settings &gt; Ads.</p>
        <button id="ads-close" disabled style="margin-top:24px;min-height:50px;padding:12px 28px;border-radius:999px;border:0;background:#0A84FF;color:#fff;font-weight:700;font-size:17px;opacity:.45">Close in ${seconds}s</button>
      </div>`;
    document.body.appendChild(overlay);
    const btn = overlay.querySelector<HTMLButtonElement>('#ads-close')!;
    let left = seconds;
    const timer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(timer);
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.textContent = kind === 'Rewarded' ? 'Close & claim thanks' : 'Close ad';
      } else {
        btn.textContent = `Close in ${left}s`;
      }
    }, 1000);
    btn.onclick = () => { overlay.remove(); resolve(true); };
  });
}

export const INTERSTITIAL_CAP_MS = 5 * 60 * 1000; // max 1 interstitial per 5 minutes

/** Show an interstitial if ads are on and the frequency cap allows it.
 *  Returns true if an ad (or placeholder) was shown. Never blocks playback
 *  on failure — callers should navigate regardless. */
export async function maybeShowInterstitial(force = false): Promise<boolean> {
  const cfg = getAdsConfig();
  if (!cfg.enabled) return false;
  const last = Number(localStorage.getItem(K.lastInterstitial) || 0);
  if (!force && Date.now() - last < INTERSTITIAL_CAP_MS) return false;
  await initializeAds();
  localStorage.setItem(K.lastInterstitial, String(Date.now()));
  if (isNative() && cfg.interstitialUnitId) {
    try {
      const r = await NativeAppLovinMax.showInterstitial({adUnitId: cfg.interstitialUnitId});
      if (r.shown) return true;
    } catch { /* fall through to placeholder */ }
  }
  return placeholderFullscreen('Interstitial', 3);
}

export async function showRewarded(): Promise<boolean> {
  const cfg = getAdsConfig();
  if (!cfg.enabled) return false;
  await initializeAds();
  if (isNative() && cfg.rewardedUnitId) {
    try {
      const r = await NativeAppLovinMax.showRewarded({adUnitId: cfg.rewardedUnitId});
      if (r.shown) return !!r.rewarded;
    } catch { /* fall through to placeholder */ }
  }
  return placeholderFullscreen('Rewarded', 5);
}
