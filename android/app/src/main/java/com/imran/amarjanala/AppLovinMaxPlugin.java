package com.imran.amarjanala;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * AppLovin MAX Capacitor plugin — STUB.
 *
 * There is no maintained AppLovin MAX plugin on npm for Capacitor
 * (AppLovin's official plugin targets Cordova), so the app talks to this
 * native bridge named "AppLovinMax" (see src/ads/applovin.ts).
 *
 * TODO(Imran) to make real ads work:
 *  1. Create an AppLovin account + app, get the SDK key and ad unit IDs.
 *  2. Add the MAX SDK dependency in android/app/build.gradle, e.g.
 *       implementation 'com.applovin:applovin-sdk:<latest-version>'
 *     (pin the current version from AppLovin's Android integration docs;
 *     do not ship with a dynamic '+' version.)
 *  3. Replace each stub below with the real MAX calls:
 *       initialize      -> AppLovinSdk.getInstance(context).setMediationProvider("max");
 *                          AppLovinSdk.initializeSdk(context, listener)
 *                          + test mode: sdk.getSettings().setTestDeviceAdvertisingIds(...)
 *       showBanner      -> MaxAdView(adUnitId, activity), anchored above the tab bar
 *       hideBanner      -> adView.destroy() / setVisibility(GONE)
 *       showInterstitial-> MaxInterstitialAd(adUnitId, activity); loadAd(); showAd()
 *       showRewarded    -> MaxRewardedAd.getInstance(adUnitId, activity); loadAd(); showAd()
 *     Resolve each PluginCall from the MAX listener callbacks
 *     (onAdLoaded / onAdDisplayed / onAdHidden / onUserRewarded).
 *  4. Add a privacy policy URL + consent (UMP/GDPR) before enabling
 *     real ads, and keep test mode ON until the app is approved.
 *
 * Until then every method resolves with { shown: false, stub: true } and
 * the web layer shows clearly-labelled placeholder ads instead.
 */
@CapacitorPlugin(name = "AppLovinMax")
public class AppLovinMaxPlugin extends Plugin {

    @PluginMethod
    public void initialize(PluginCall call) {
        // TODO: AppLovinSdk.initializeSdk(...) using call.getString("sdkKey")
        JSObject ret = new JSObject();
        ret.put("initialized", false);
        ret.put("stub", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void showBanner(PluginCall call) {
        // TODO: create/show MaxAdView with call.getString("adUnitId")
        JSObject ret = new JSObject();
        ret.put("shown", false);
        ret.put("stub", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void hideBanner(PluginCall call) {
        // TODO: hide/destroy the MaxAdView
        call.resolve();
    }

    @PluginMethod
    public void showInterstitial(PluginCall call) {
        // TODO: MaxInterstitialAd load + show; resolve shown=true on display
        JSObject ret = new JSObject();
        ret.put("shown", false);
        ret.put("stub", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void showRewarded(PluginCall call) {
        // TODO: MaxRewardedAd load + show; rewarded=true in onUserRewarded
        JSObject ret = new JSObject();
        ret.put("shown", false);
        ret.put("rewarded", false);
        ret.put("stub", true);
        call.resolve(ret);
    }
}
