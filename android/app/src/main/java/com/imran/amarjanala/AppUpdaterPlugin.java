package com.imran.amarjanala;

import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;

/**
 * In-app updater (GitHub Releases APK).
 *
 * downloadAndInstall({url, fileName}):
 *  1. Android 8+: if "Install unknown apps" is not allowed for this app,
 *     open that settings screen and resolve {started:false,
 *     needsPermission:true}. The user grants it once, then taps again.
 *  2. Enqueue the APK with DownloadManager into
 *     getExternalFilesDir(Download)/updates/<fileName> and resolve
 *     {started:true} immediately.
 *  3. Poll the download on a background thread, emitting
 *     "downloadProgress" events {fraction, downloadedBytes, totalBytes,
 *     state: downloading|installing|error}.
 *  4. On success, launch the system package-installer intent via
 *     FileProvider (authority "<applicationId>.fileprovider", paths in
 *     res/xml/file_paths.xml). The user confirms the install there —
 *     Android does not allow silent installs for sideloaded apps.
 *
 * The update APK must be signed with the SAME keystore as the installed
 * app and have a higher versionCode, or the installer will reject it.
 * Requires REQUEST_INSTALL_PACKAGES in AndroidManifest.xml.
 * NOTE: uncompiled on the Muse VM (no Android SDK) — verify in
 * Android Studio on first build.
 */
@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        String fileName = call.getString("fileName", "update.apk");
        if (url == null || url.isEmpty()) {
            call.reject("Missing url");
            return;
        }
        // Keep only a safe file name, force .apk
        fileName = fileName.replaceAll("[^A-Za-z0-9._-]", "_");
        if (!fileName.toLowerCase().endsWith(".apk")) fileName += ".apk";

        Context context = getContext();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !context.getPackageManager().canRequestPackageInstalls()) {
            Intent settings = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + context.getPackageName()));
            settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(settings);
            JSObject ret = new JSObject();
            ret.put("started", false);
            ret.put("needsPermission", true);
            call.resolve(ret);
            return;
        }

        File baseDir = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        if (baseDir == null) {
            call.reject("Download storage unavailable on this device.");
            return;
        }
        File dir = new File(baseDir, "updates");
        if (!dir.exists() && !dir.mkdirs()) {
            call.reject("Could not create update download directory.");
            return;
        }
        File dest = new File(dir, fileName);
        if (dest.exists()) dest.delete();

        DownloadManager dm = (DownloadManager) context.getSystemService(Context.DOWNLOAD_SERVICE);
        if (dm == null) {
            call.reject("DownloadManager unavailable on this device.");
            return;
        }
        DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
        request.setTitle("Chokh update");
        request.setDescription(fileName);
        request.setMimeType("application/vnd.android.package-archive");
        request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        request.setDestinationUri(Uri.fromFile(dest));

        final long downloadId;
        try {
            downloadId = dm.enqueue(request);
        } catch (Exception e) {
            call.reject("Could not start download: " + e.getMessage());
            return;
        }

        JSObject ret = new JSObject();
        ret.put("started", true);
        call.resolve(ret);

        final String finalFileName = fileName;
        new Thread(() -> pollDownload(dm, downloadId, dest, finalFileName)).start();
    }

    private void pollDownload(DownloadManager dm, long downloadId, File dest, String fileName) {
        DownloadManager.Query query = new DownloadManager.Query().setFilterById(downloadId);
        while (true) {
            try (Cursor cursor = dm.query(query)) {
                if (cursor == null || !cursor.moveToFirst()) {
                    emitProgress(-1, 0, 0, "error", "Download not found.");
                    return;
                }
                int status = cursor.getInt(
                        cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                long downloaded = cursor.getLong(
                        cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                long total = cursor.getLong(
                        cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));

                if (status == DownloadManager.STATUS_SUCCESSFUL) {
                    emitProgress(1, downloaded, total > 0 ? total : downloaded, "installing", null);
                    launchInstaller(dest);
                    return;
                }
                if (status == DownloadManager.STATUS_FAILED) {
                    int reason = cursor.getInt(
                            cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON));
                    emitProgress(-1, downloaded, total, "error",
                            "Download failed (reason " + reason + "). Check connection and retry.");
                    return;
                }
                double fraction = total > 0 ? (double) downloaded / (double) total : -1;
                emitProgress(fraction, downloaded, total, "downloading", null);
            } catch (Exception e) {
                emitProgress(-1, 0, 0, "error", "Download error: " + e.getMessage());
                return;
            }
            try {
                Thread.sleep(400);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    private void launchInstaller(File apk) {
        try {
            Context context = getContext();
            Uri uri = FileProvider.getUriForFile(
                    context, context.getPackageName() + ".fileprovider", apk);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                    | Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
        } catch (Exception e) {
            emitProgress(-1, 0, 0, "error", "Could not open installer: " + e.getMessage());
        }
    }

    private void emitProgress(double fraction, long downloaded, long total,
                              String state, String message) {
        JSObject data = new JSObject();
        data.put("fraction", fraction);
        data.put("downloadedBytes", downloaded);
        data.put("totalBytes", total);
        data.put("state", state);
        if (message != null) data.put("message", message);
        notifyListeners("downloadProgress", data);
    }
}
