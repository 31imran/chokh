# Chokh (placeholder name — rename later)

Imran's own media app v1: Capacitor + React + TypeScript + Tailwind, Apple HIG design
system from `~/workspace/your_files/janala-reverse/janala-flows-report.md` §9.
Package: `com.imran.amarjanala`. **Bring your own server** — no channels, streams or
server lists are bundled; catalogue is clearly-labelled demo data.

## Run (web)
```bash
cd ~/workspace/janala-app
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build -> dist/
npm run preview    # preview the production build
```

## Build APK (on Imran's PC — no Android SDK on the Muse VM)
1. Install Android Studio (includes SDK + JDK 17/21).
2. Copy this folder to the PC, then:
```bash
npm install
npm run build
npx cap sync android
npx cap open android
```
3. In Android Studio: Build → Build App Bundle(s) / APK(s) → Build APK(s).
   Debug APK lands in `android/app/build/outputs/apk/debug/`.
4. For release: Build → Generate Signed App Bundle, create a keystore, keep it safe.
   Ship AAB with ABI splits (Play does this automatically).

## What's real vs mock (v1)
Real: 5-tab glass navigation, large collapsing titles, Home shelves, Browse grid,
Title + source-picker sheet, Live categories/favourites/search, unified Search,
My List + Continue Watching + servers + favourites persisted in IndexedDB (Dexie),
player with hls.js (lazy-loaded chunk) for user-supplied .m3u8, native video for
.mp4, seek/±10s/PiP/fullscreen, resume progress, BN/EN toggle, accent themes,
onboarding sheet, dark-first HIG tokens, reduced-motion/transparency support.
Mock/demo: all titles/channels/posters (gradient placeholders), source sizes,
server reachability ("Not checked yet"), QR scan (placeholder alert),
FTP/Jellyfin adapters (stored, not yet parsed), voice search, sync/pairing,
native Media3 player.

## Next steps (v2)
1. M3U parser -> real channel list from user's playlist; FTP listing + Jellyfin adapters.
2. Metadata enrichment + dedupe across servers; virtualised grids (@tanstack/virtual).
3. Native Media3 player plugin (PiP, background audio, subtitles .srt), VLC fallback only.
4. QR scanner plugin, voice search (Web Speech / Capacitor plugin), match reminders.
5. Rename app + icon/splash, cleartext scoped to user LAN servers via network-security-config.
6. TV layout (left rail + D-pad focus), downloads, EPG.

## Structure
```
src/App.tsx          screens + shell (split into features/ as it grows)
src/data/demo.ts     demo catalogue (labelled DEMO)
src/data/db.ts       Dexie schema: progress, mylist, servers, favChannels
src/app/store.ts     zustand settings + BN/EN strings
src/index.css        HIG design tokens (§9.6/9.9) + glass/spring utilities
android/             Capacitor Android project (synced, needs SDK to compile)
```

## Ads — AppLovin MAX (scaffold, placeholder/test mode)

AppLovin MAX integration is scaffolded but **not live**: no account, SDK
key, or ad unit IDs exist yet, so the app shows clearly-labelled
placeholder ads in test mode (banner above the tab bar, interstitial on
Play with a 1-per-5-minutes cap, rewarded "Watch ad to support" in
Settings). Toggle and keys live in **Settings > Ads** (stored only on
the device).

Why a custom bridge? There is no maintained AppLovin MAX plugin on npm
for Capacitor (AppLovin's official plugin is for Cordova). The app uses
`src/ads/applovin.ts` (TypeScript interface + web placeholder fallback)
talking to a native Capacitor plugin stub,
`android/app/src/main/java/com/imran/amarjanala/AppLovinMaxPlugin.java`.

### To turn real ads on (Imran)
1. Create an AppLovin account at applovin.com and add the app
   (package `com.imran.amarjanala`, distributed via GitHub Releases/APK,
   not Play Store).
2. In the MAX dashboard create ad units: **Banner**, **Interstitial**,
   **Rewarded**. Copy the **SDK key** and the three **ad unit IDs**.
3. Paste them in the app under Settings > Ads (or fill `AD_DEFAULTS` in
   `src/ads/applovin.ts`). Keep **Test mode ON** while testing.
4. Add the MAX Android SDK dependency in `android/app/build.gradle`
   (TODO comment marks the spot; pin the current version from
   AppLovin's Android integration docs) and implement the stub methods
   in `AppLovinMaxPlugin.java` (each method has TODO notes).
5. Publish a **privacy policy** page (what data ads collect, contact)
   and link it in the app + GitHub repo; add consent handling
   (GDPR/UMP) before serving real ads to EEA users.
6. Test with test ads, verify in the MAX dashboard, then turn
   **Test mode OFF** for release. Never click your own live ads.

Note: ad revenue needs real users and policy-compliant content —
only serve ads alongside content you have the rights to distribute.

## In-app updates — GitHub Releases

The app updates itself from GitHub Releases (no Play Store needed):
on start it silently checks the latest release, and **Settings > Updates**
has a manual **Check for updates** button. If a newer version exists, a
banner/modal shows the release notes and a **Download & Install** button
with a progress bar. On Android the APK downloads inside the app
(DownloadManager) and the system install screen opens for confirmation;
in the web preview the APK downloads through the browser.

Code: `src/update/updater.ts` (check + semver compare + download),
native `AppUpdaterPlugin.java` (DownloadManager + FileProvider install
intent, `REQUEST_INSTALL_PACKAGES` permission, `res/xml/file_paths.xml`).

### To publish an update (Imran)
1. Set the repo: replace `OWNER/REPO` in `UPDATE_DEFAULTS`
   (`src/update/updater.ts`) with your real `owner/repo`, or type it in
   Settings > Updates on the phone (stored on device only).
2. Bump the version everywhere for each release: `APP_VERSION` in
   `src/update/updater.ts`, `version` in `package.json`, and
   `versionCode` (must increase) + `versionName` in
   `android/app/build.gradle`.
3. Build a **signed release APK** in Android Studio
   (Build → Generate Signed App Bundle / APK → APK).
   ⚠️ **Always sign with the SAME keystore** as the installed app and
   keep that keystore + passwords backed up. A different key = Android
   refuses the update and users must uninstall/reinstall (losing data).
   Debug APKs are signed with a debug key — fine for testing updates
   between debug builds, but do not mix debug and release installs.
4. On GitHub: Releases → Draft a new release → tag `v0.2.0` (must be
   higher than the app's `APP_VERSION`), write release notes (shown in
   the app), attach the APK as a release asset (any `.apk` name works;
   e.g. `amarjanala-v0.2.0.apk` — if several APKs are attached, a
   release/universal one is preferred over a debug one), publish.
5. First install on a phone still needs the APK shared manually (GitHub
   Release link). The first in-app update will ask the user to allow
   **"Install unknown apps"** for Chokh once; after that, updates
   are one tap + system confirmation. Android never allows fully
   silent installs for sideloaded apps.
