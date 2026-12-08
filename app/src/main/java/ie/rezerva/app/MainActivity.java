package ie.rezerva.app;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.IntentFilter;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.drawable.Icon;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.BatteryManager;
import android.os.PowerManager;
import android.provider.Settings;
import android.graphics.Color;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.WindowManager;

import androidx.core.content.FileProvider;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Hosts the offline web app from assets/www and exposes a small bridge for storage, files and reminders. */
public class MainActivity extends Activity {
    private static final int REQ_EXPORT = 41;
    private static final int REQ_IMPORT = 42;
    private static final int REQ_NOTIF = 43;
    private static final int REQ_SCAN = 44;
    private static final int REQ_LEAF_FILE = 45;
    private static final int REQ_LEAF_PHOTO = 46;
    private static final int REQ_CAMERA = 47;
    private static final int REQ_BK_FOLDER = 48;
    private static final int REQ_BK_COPY = 49;
    private static final int REQ_BK_AUTH = 50;
    /** A backup with leaflets can be large; anything bigger than this is not read. */
    private static final long MAX_BACKUP_BYTES = 400L * 1024 * 1024;
    private BackupManager bk;
    /** A password-protected backup the person opened, waiting for its password. */
    private byte[] pendingRestore;
    private String copyState, copyLeaf, revealPurpose;

    private WebView web;
    private String pendingExport;
    private boolean pageReady = false;
    private String pendingIncoming;
    private String leafMed;
    private File leafPhoto;
    private String pendingEmergency;
    private FrameLayout root;
    private String torchId;
    private boolean torchChecked = false;
    /** File reading/copying off the main thread so a huge or slow file can't freeze the app. */
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private static final long MAX_IMPORT_BYTES = 20L * 1024 * 1024;
    private static final long MAX_LEAFLET_BYTES = 60L * 1024 * 1024;

    static final String ACTION_EMERGENCY = "ie.rezerva.app.EMERGENCY";
    static final String EXTRA_EMERGENCY = "rz_em";
    private static final String EM_CHANNEL = "emergency";
    private static final int EM_NOTIF_ID = 1900;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        bk = new BackupManager(this);
        if (savedInstanceState != null) {
            leafMed = savedInstanceState.getString("leafMed");
            String lp = savedInstanceState.getString("leafPhoto");
            if (lp != null) leafPhoto = new File(lp);
        }
        web = new WebView(this);
        root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        // Android 15+ draws apps edge to edge: keep the page clear of the status bar, navigation bar and keyboard.
        if (Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
                return WindowInsets.CONSUMED;
            });
        }
        setDarkBars(false);
        cleanShareFolder();

        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        // The page is an app asset (always readable); no other file access is needed.
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(false);
        ws.setGeolocationEnabled(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        ws.setBuiltInZoomControls(false);
        ws.setSupportZoom(false);
        ws.setTextZoom(100);

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                String scheme = u.getScheme();
                if ("http".equals(scheme) || "https".equals(scheme) || "mailto".equals(scheme) || "tel".equals(scheme)) {
                    openExternal(u.toString());
                    return true;
                }
                // Only the app's own pages may load in this WebView (it has the bridge attached).
                return !u.toString().startsWith("file:///android_asset/www/");
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                pageReady = true;
                if (pendingIncoming != null) {
                    String t = pendingIncoming;
                    pendingIncoming = null;
                    deliverIncoming(t);
                }
                if (lockedWaiting) { lockedWaiting = false; deliverLocked(); }
                if (pendingEmergency != null) {
                    String e = pendingEmergency;
                    pendingEmergency = null;
                    deliverEmergency(e);
                }
            }
        });
        web.loadUrl("file:///android_asset/www/index.html");

        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
        }
        Reminders.scheduleFromState(this);
        // Don't replay a file or shortcut intent when the app is reopened from Recents or recreated.
        boolean fromHistory = (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        if (savedInstanceState == null && !fromHistory) handleIncomingIntent(getIntent());

        // Back: Android 13+ (and always on Android 16 when targeting it) uses OnBackInvokedCallback.
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (leafMed != null) out.putString("leafMed", leafMed);
        if (leafPhoto != null) out.putString("leafPhoto", leafPhoto.getAbsolutePath());
    }

    @Override
    protected void onDestroy() {
        io.shutdownNow();
        if (web != null) {
            if (root != null) root.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /** Status/navigation bar area follows the app: dark in emergency mode or dark theme. */
    private void setDarkBars(boolean forceDark) {
        boolean night = (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        boolean dark = forceDark || night;
        if (root != null) root.setBackgroundColor(dark ? Color.parseColor("#101614") : Color.parseColor("#EDF0EC"));
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(dark ? 0 : light, light);
            }
        }
    }

    /** Old sync/backup files handed to other apps are removed after an hour (they contain personal data). */
    private void cleanShareFolder() {
        io.execute(() -> {
            File dir = new File(getCacheDir(), "share");
            File[] files = dir.listFiles();
            if (files == null) return;
            long cutoff = System.currentTimeMillis() - 3600_000L;
            for (File f : files) if (f.lastModified() < cutoff) f.delete();
        });
    }

    private String installId() {
        File f = new File(getNoBackupFilesDir(), "install-id");
        try {
            if (f.exists()) {
                String s = new String(java.nio.file.Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8).trim();
                if (!s.isEmpty()) return s;
            }
            String id = UUID.randomUUID().toString();
            try (FileOutputStream out = new FileOutputStream(f)) { out.write(id.getBytes(StandardCharsets.UTF_8)); }
            return id;
        } catch (Exception e) {
            return "";
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIncomingIntent(intent);
    }

    /** A sync or backup file opened from Files / Quick Share, or shared to the app. */
    private void handleIncomingIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (ACTION_EMERGENCY.equals(action)) {
            String type = intent.getStringExtra(EXTRA_EMERGENCY);
            intent.setAction(Intent.ACTION_MAIN);
            try {
                ShortcutManager sm = getSystemService(ShortcutManager.class);
                if (sm != null && type != null) sm.reportShortcutUsed("em-" + type);
            } catch (Exception ignored) {
            }
            if (type != null) deliverEmergency(type);
            return;
        }
        Uri uri = null;
        if (Intent.ACTION_VIEW.equals(action)) {
            uri = intent.getData();
        } else if (Intent.ACTION_SEND.equals(action)) {
            Object extra = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (extra instanceof Uri) uri = (Uri) extra;
            if (uri == null) {
                String text = intent.getStringExtra(Intent.EXTRA_TEXT);
                intent.setAction(Intent.ACTION_MAIN);
                if (text != null && text.length() <= MAX_IMPORT_BYTES) deliverIncoming(text);
                return;
            }
        }
        if (uri == null) return;
        intent.setAction(Intent.ACTION_MAIN);
        if (!isForeignContentUri(uri)) return;
        readTextAsync(uri);
    }

    /**
     * Files handed to the app by other apps must be real content:// documents from another app.
     * file:// paths and the app's own FileProvider are refused, so another app can't make Rezerva
     * read its own private files (state, leaflets) through an incoming VIEW/SEND intent.
     */
    private boolean isForeignContentUri(Uri uri) {
        if (!"content".equals(uri.getScheme())) return false;
        String auth = uri.getAuthority();
        return auth != null && !auth.startsWith(getPackageName());
    }

    /** Only these links leave the app; anything else (intent:, file:, content:, javascript:…) is ignored. */
    private static boolean isSafeExternal(Uri u) {
        String s = u == null ? null : u.getScheme();
        if (s == null) return false;
        s = s.toLowerCase(java.util.Locale.ROOT);
        return s.equals("https") || s.equals("http") || s.equals("mailto") || s.equals("tel");
    }

    /** Leaflet files are photos or PDFs with a plain name; the same rule as BackupManager. */
    static boolean isSafeLeafletName(String n) {
        return n != null && BackupManager.isLeafletName(n);
    }

    private void readTextAsync(final Uri uri) {
        io.execute(() -> {
            byte[] b;
            try { b = readBytes(uri, MAX_BACKUP_BYTES); } catch (Exception e) { b = new byte[0]; }
            if (BackupCodec.looksLikeBackup(b)) {
                final byte[] f = b;
                runOnUiThread(() -> { pendingRestore = f; deliverLocked(); });
                return;
            }
            final String t = b.length > MAX_IMPORT_BYTES ? "" : new String(b, StandardCharsets.UTF_8);
            runOnUiThread(() -> deliverIncoming(t));
        });
    }

    private boolean lockedWaiting = false;
    private void deliverLocked() {
        if (!pageReady) { lockedWaiting = true; return; }
        js("window.onBackupLocked && window.onBackupLocked()");
    }

    private byte[] readBytes(Uri uri, long max) throws Exception {
        try (InputStream is = getContentResolver().openInputStream(uri)) {
            if (is == null) throw new Exception("No input stream");
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            while ((n = is.read(buf)) > 0) {
                bo.write(buf, 0, n);
                if (bo.size() > max) throw new Exception("File too large");
            }
            return bo.toByteArray();
        }
    }

    private String leafletNames(String leafJson) { return leafJson == null ? "[]" : leafJson; }

    /** Seals and writes a backup off the main thread; the page hears back through onBackupDone. */
    private void runBackup(final String state, final String leaf, final Uri copyTo) {
        io.execute(() -> {
            String err = null;
            long size = 0;
            try {
                String pw = bk.password();
                if (pw == null) throw new Exception("password");
                byte[] data = bk.build(state, leafletNames(leaf), leafletDir(), pw);
                if (copyTo != null) {
                    try (OutputStream os = getContentResolver().openOutputStream(copyTo, "wt")) {
                        if (os == null) throw new Exception("write");
                        os.write(data);
                    }
                    size = data.length;
                } else {
                    size = bk.writeToFolder(data);
                }
            } catch (OutOfMemoryError e) {
                err = "memory";
            } catch (Exception e) {
                err = String.valueOf(e.getMessage());
            }
            if (copyTo == null) bk.recordResult(size, err);
            final String q = err == null ? "null" : JSONObject.quote(err);
            js("window.onBackupDone && window.onBackupDone(" + (err == null) + "," + q + "," + (copyTo != null) + "," + size + ")");
        });
    }

    private void deliverReveal(String pw) {
        String purpose = revealPurpose == null ? "" : revealPurpose;
        revealPurpose = null;
        js("window.onBackupReveal && window.onBackupReveal(" + (pw == null ? "null" : JSONObject.quote(pw)) + "," + JSONObject.quote(purpose) + ")");
    }

    /** Fingerprint, face or the phone's PIN/pattern before the backup password is shown or printed. */
    @SuppressWarnings("deprecation")
    private void confirmIdentity(String title) {
        android.app.KeyguardManager km = (android.app.KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        // No screen lock on this phone: anyone holding it can already see everything.
        if (km == null || !km.isDeviceSecure()) { deliverReveal(bk.password()); return; }
        if (Build.VERSION.SDK_INT >= 30) {
            android.hardware.biometrics.BiometricPrompt bp = new android.hardware.biometrics.BiometricPrompt.Builder(this)
                    .setTitle(title)
                    .setAllowedAuthenticators(android.hardware.biometrics.BiometricManager.Authenticators.BIOMETRIC_WEAK
                            | android.hardware.biometrics.BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                    .build();
            bp.authenticate(new android.os.CancellationSignal(), getMainExecutor(), new android.hardware.biometrics.BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(android.hardware.biometrics.BiometricPrompt.AuthenticationResult result) { deliverReveal(bk.password()); }

                @Override
                public void onAuthenticationError(int code, CharSequence msg) { deliverReveal(null); }
            });
        } else {
            Intent i = km.createConfirmDeviceCredentialIntent(title, null);
            if (i == null) { deliverReveal(bk.password()); return; }
            startActivityForResult(i, REQ_BK_AUTH);
        }
    }

    /** An emergency shortcut from the app icon (long-press). */
    private void deliverEmergency(String type) {
        if (!pageReady) { pendingEmergency = type; return; }
        js("window.onEmShortcut && window.onEmShortcut(" + JSONObject.quote(type) + ")");
    }

    private String torchCameraId() {
        if (torchChecked) return torchId;
        torchChecked = true;
        try {
            CameraManager cm = (CameraManager) getSystemService(CAMERA_SERVICE);
            if (cm == null) return null;
            for (String id : cm.getCameraIdList()) {
                Boolean flash = cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (flash != null && flash) { torchId = id; return id; }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private void emergencyNotification(String title, String text) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (title == null || title.isEmpty()) { nm.cancel(EM_NOTIF_ID); return; }
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        NotificationChannel ch = new NotificationChannel(EM_CHANNEL, title.contains(":") ? title.substring(0, title.indexOf(':')) : title, NotificationManager.IMPORTANCE_LOW);
        nm.createNotificationChannel(ch);
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(this, EM_CHANNEL)
                .setSmallIcon(R.drawable.ic_notif)
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(pi)
                .setOngoing(true)
                .setShowWhen(false)
                .build();
        nm.notify(EM_NOTIF_ID, n);
    }

    private void deliverIncoming(String text) {
        if (!pageReady) { pendingIncoming = text; return; }
        js("window.onImportData && window.onImportData(" + JSONObject.quote(text) + ")");
    }

    private File leafletDir() {
        File d = new File(getFilesDir(), "leaflets");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private static String safe(String s) {
        return s == null ? "x" : s.replaceAll("[^A-Za-z0-9_-]", "_");
    }

    private void startLeafletPhoto() {
        try {
            leafPhoto = new File(leafletDir(), safe(leafMed) + "-" + System.currentTimeMillis() + ".jpg");
            Uri out = FileProvider.getUriForFile(this, getPackageName() + ".files", leafPhoto);
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            i.putExtra(MediaStore.EXTRA_OUTPUT, out);
            i.setClipData(ClipData.newRawUri("leaflet", out));
            i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(i, REQ_LEAF_PHOTO);
        } catch (Exception e) {
            leafPhoto = null;
            js("window.onLeafletError && window.onLeafletError()");
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_CAMERA && grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            startLeafletPhoto();
        }
    }

    private String readText(Uri uri) throws Exception {
        try (InputStream is = getContentResolver().openInputStream(uri)) {
            if (is == null) throw new Exception("No input stream");
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) > 0) {
                bo.write(buf, 0, n);
                if (bo.size() > MAX_IMPORT_BYTES) throw new Exception("File too large");
            }
            return new String(bo.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    @Override
    protected void onPause() {
        if (web != null) web.evaluateJavascript("window.appFlush && window.appFlush()", null);
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.appResume && window.appResume()", null);
    }

    /** Android 12 and older only: newer versions use the OnBackInvokedCallback registered in onCreate. */
    @android.annotation.SuppressLint("GestureBackNavigation")
    @Override
    public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.appBack ? window.appBack() : false", value -> {
            if ("true".equals(value)) return;
            // In emergency mode the app goes to the background instead of closing, so it keeps running.
            if ("\"bg\"".equals(value)) { moveTaskToBack(true); return; }
            finish();
        });
    }

    /** Kept as a field so it isn't garbage-collected while the print job is laid out. */
    private WebView printView;

    private void printHtml(String html, String job) {
        final WebView pv = new WebView(this);
        printView = pv;
        pv.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                if (pm == null) return;
                PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(job);
                pm.print(job, adapter, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
            }
        });
        pv.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    private void openExternal(String url) {
        try {
            Uri u = Uri.parse(url);
            if (!isSafeExternal(u)) return;
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (Exception ignored) {
        }
    }

    private void js(final String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri uri = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
        if (requestCode == REQ_EXPORT) {
            String content = pendingExport;
            pendingExport = null;
            if (uri == null || content == null) { js("window.onExportDone && window.onExportDone(false)"); return; }
            try (OutputStream os = getContentResolver().openOutputStream(uri, "wt")) {
                if (os == null) throw new Exception("No output stream");
                os.write(content.getBytes(StandardCharsets.UTF_8));
                js("window.onExportDone && window.onExportDone(true)");
            } catch (Exception e) {
                js("window.onExportDone && window.onExportDone(false," + JSONObject.quote(String.valueOf(e.getMessage())) + ")");
            }
        } else if (requestCode == REQ_IMPORT) {
            if (uri == null) return;
            readTextAsync(uri);
        } else if (requestCode == REQ_BK_FOLDER) {
            if (uri == null) { js("window.onBackupFolder && window.onBackupFolder(null)"); return; }
            String name;
            try { name = bk.setFolder(uri); } catch (Exception e) { name = null; }
            js("window.onBackupFolder && window.onBackupFolder(" + (name == null ? "null" : JSONObject.quote(name)) + ")");
        } else if (requestCode == REQ_BK_COPY) {
            String st = copyState, lf = copyLeaf;
            copyState = null; copyLeaf = null;
            if (uri == null || st == null) { js("window.onBackupDone && window.onBackupDone(false,null,true,0)"); return; }
            runBackup(st, lf, uri);
        } else if (requestCode == REQ_BK_AUTH) {
            deliverReveal(resultCode == RESULT_OK ? bk.password() : null);
        } else if (requestCode == REQ_LEAF_FILE) {
            final String med = leafMed;
            if (uri == null || med == null) return;
            final Uri src = uri;
            io.execute(() -> {
                File f = null;
                try {
                    String mime = getContentResolver().getType(src);
                    if (mime == null) mime = "application/octet-stream";
                    String ext = mime.equals("application/pdf") ? ".pdf" : mime.equals("image/png") ? ".png" : mime.startsWith("image/") ? ".jpg" : ".bin";
                    f = new File(leafletDir(), safe(med) + "-" + System.currentTimeMillis() + ext);
                    long total = 0;
                    try (InputStream is = getContentResolver().openInputStream(src); FileOutputStream out = new FileOutputStream(f)) {
                        if (is == null) throw new Exception("No input stream");
                        byte[] buf = new byte[16384];
                        int n;
                        while ((n = is.read(buf)) > 0) {
                            total += n;
                            if (total > MAX_LEAFLET_BYTES) throw new Exception("File too large");
                            out.write(buf, 0, n);
                        }
                    }
                    js("window.onLeafletAdded && window.onLeafletAdded(" + JSONObject.quote(med) + "," + JSONObject.quote(f.getName()) + "," + JSONObject.quote(mime) + ")");
                } catch (Exception e) {
                    if (f != null) f.delete();
                    js("window.onLeafletError && window.onLeafletError()");
                }
            });
        } else if (requestCode == REQ_LEAF_PHOTO) {
            File f = leafPhoto;
            leafPhoto = null;
            if (f == null) return;
            if (resultCode == RESULT_OK && f.exists() && f.length() > 0) {
                js("window.onLeafletAdded && window.onLeafletAdded(" + JSONObject.quote(leafMed) + "," + JSONObject.quote(f.getName()) + ",\"image/jpeg\")");
            } else {
                f.delete();
            }
        } else if (requestCode == REQ_SCAN) {
            String payload = (resultCode == RESULT_OK && data != null) ? data.getStringExtra(ScanActivity.EXTRA_PAYLOAD) : null;
            if (payload != null) js("window.onSyncData && window.onSyncData(" + JSONObject.quote(payload) + ")");
        }
    }

    /** Methods callable from JavaScript as window.AndroidBridge.*  (run on a background thread). */
    private class Bridge {
        /** The saved state; null if there is none yet; "\u0000READ_ERROR" if it exists but couldn't be read. */
        @JavascriptInterface
        public String load() {
            return Store.read(MainActivity.this);
        }

        /** Throws (as a JavaScript error) if the data couldn't be written, so the page can tell the user. */
        @JavascriptInterface
        public void save(String json) {
            Store.write(MainActivity.this, json);
        }

        /** Never backed up: tells the page whether its saved data came from another installation. */
        @JavascriptInterface
        public String installId() {
            return MainActivity.this.installId();
        }

        @JavascriptInterface
        public void setDark(final boolean dark) {
            runOnUiThread(() -> setDarkBars(dark));
        }

        @JavascriptInterface
        public void schedule(int hour, boolean on) {
            Reminders.schedule(MainActivity.this, hour, on);
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "";
            }
        }

        /** QR code as "size:bits" (row-major, '1' = dark), drawn by the page on a canvas. */
        @JavascriptInterface
        public String qrMatrix(String text) {
            try {
                Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
                hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.L);
                hints.put(EncodeHintType.MARGIN, 0);
                hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
                BitMatrix m = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, hints);
                int n = m.getWidth();
                StringBuilder sb = new StringBuilder(n * n + 8);
                sb.append(n).append(':');
                for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) sb.append(m.get(x, y) ? '1' : '0');
                return sb.toString();
            } catch (Exception e) {
                return "0:";
            }
        }

        @JavascriptInterface
        public void scanQr(final String lang) {
            runOnUiThread(() -> {
                Intent i = new Intent(MainActivity.this, ScanActivity.class);
                i.putExtra("lang", lang);
                startActivityForResult(i, REQ_SCAN);
            });
        }

        @JavascriptInterface
        public void keepScreenOn(final boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Opens Android's share sheet (Quick Share, Bluetooth, ...) with the text saved as a file. */
        @JavascriptInterface
        public void shareFile(final String name, final String mime, final String content, final String title) {
            runOnUiThread(() -> {
                try {
                    File dir = new File(getCacheDir(), "share");
                    if (!dir.exists()) dir.mkdirs();
                    File f = new File(dir, safe(name.replaceAll("\\.json$", "")) + ".json");
                    try (FileOutputStream out = new FileOutputStream(f)) {
                        out.write(content.getBytes(StandardCharsets.UTF_8));
                    }
                    Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType(mime);
                    send.putExtra(Intent.EXTRA_STREAM, uri);
                    send.setClipData(ClipData.newRawUri(name, uri));
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(send, title));
                } catch (Exception e) {
                    js("window.onExportDone && window.onExportDone(false," + JSONObject.quote(String.valueOf(e.getMessage())) + ")");
                }
            });
        }

        /** mode "file": pick a PDF or image; mode "photo": take a picture with the camera. */
        @JavascriptInterface
        public void pickLeaflet(final String medId, final String mode) {
            runOnUiThread(() -> {
                leafMed = medId;
                if ("photo".equals(mode)) {
                    if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
                    } else {
                        startLeafletPhoto();
                    }
                    return;
                }
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/pdf", "image/*"});
                try {
                    startActivityForResult(i, REQ_LEAF_FILE);
                } catch (Exception e) {
                    js("window.onLeafletError && window.onLeafletError()");
                }
            });
        }

        @JavascriptInterface
        public void openLeaflet(final String file, final String mime) {
            runOnUiThread(() -> {
                try {
                    if (!isSafeLeafletName(file)) throw new Exception("name");
                    // Only viewers for PDFs and pictures; never an installer or a web page.
                    String m = mime != null && (mime.equals("application/pdf") || mime.matches("image/[a-z0-9.+-]+")) ? mime
                            : file.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf") ? "application/pdf" : "image/*";
                    File f = new File(leafletDir(), file);
                    Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent v = new Intent(Intent.ACTION_VIEW);
                    v.setDataAndType(u, m);
                    v.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(v);
                } catch (Exception e) {
                    js("window.onLeafletError && window.onLeafletError()");
                }
            });
        }

        @JavascriptInterface
        public void deleteLeaflet(String file) {
            if (!isSafeLeafletName(file)) return;
            new File(leafletDir(), file).delete();
        }

        @JavascriptInterface
        public void testNotification(String lang) {
            Reminders.showTest(MainActivity.this, lang);
        }

        @JavascriptInterface
        public void openUrl(String url) {
            runOnUiThread(() -> openExternal(url));
        }

        @JavascriptInterface
        public void exportFile(final String name, final String mime, final String content) {
            runOnUiThread(() -> {
                pendingExport = content;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(mime);
                i.putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(i, REQ_EXPORT);
                } catch (Exception e) {
                    pendingExport = null;
                    js("window.onExportDone && window.onExportDone(false," + JSONObject.quote(String.valueOf(e.getMessage())) + ")");
                }
            });
        }

        /** {"level":0-100,"charging":bool,"saver":bool} */
        @JavascriptInterface
        public String battery() {
            try {
                Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
                int level = b == null ? -1 : b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
                int scale = b == null ? -1 : b.getIntExtra(BatteryManager.EXTRA_SCALE, -1);
                int status = b == null ? -1 : b.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                JSONObject o = new JSONObject();
                o.put("level", level >= 0 && scale > 0 ? Math.round(level * 100f / scale) : -1);
                o.put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL);
                o.put("saver", pm != null && pm.isPowerSaveMode());
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        /** Apps can't switch battery saver on themselves, so this opens the setting. */
        @JavascriptInterface
        public void openBatterySaver() {
            runOnUiThread(() -> {
                String[] actions = {Settings.ACTION_BATTERY_SAVER_SETTINGS, Intent.ACTION_POWER_USAGE_SUMMARY, Settings.ACTION_SETTINGS};
                for (String a : actions) {
                    try {
                        startActivity(new Intent(a));
                        return;
                    } catch (Exception ignored) {
                    }
                }
            });
        }

        @JavascriptInterface
        public boolean hasTorch() {
            return torchCameraId() != null;
        }

        @JavascriptInterface
        public void torch(boolean on) {
            try {
                String id = torchCameraId();
                CameraManager cm = (CameraManager) getSystemService(CAMERA_SERVICE);
                if (id != null && cm != null) cm.setTorchMode(id, on);
            } catch (Exception ignored) {
            }
        }

        /** Brightness of this app's window only: 0..1, or below 0 to follow the system again. */
        @JavascriptInterface
        public void setBrightness(final float level) {
            runOnUiThread(() -> {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.screenBrightness = level < 0 ? WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE : Math.max(0.05f, Math.min(1f, level));
                getWindow().setAttributes(lp);
            });
        }

        @JavascriptInterface
        public void emNotify(String title, String text) {
            emergencyNotification(title, text);
        }

        /** Long-press shortcuts on the app icon, relabelled when the language changes. */
        @JavascriptInterface
        public void setShortcuts(String json) {
            try {
                ShortcutManager sm = getSystemService(ShortcutManager.class);
                if (sm == null) return;
                JSONArray arr = new JSONArray(json);
                List<ShortcutInfo> list = new ArrayList<>();
                for (int i = 0; i < arr.length() && i < sm.getMaxShortcutCountPerActivity(); i++) {
                    JSONObject o = arr.getJSONObject(i);
                    String id = o.getString("id");
                    String label = o.getString("label");
                    Intent in = new Intent(MainActivity.this, MainActivity.class);
                    in.setAction(ACTION_EMERGENCY);
                    in.putExtra(EXTRA_EMERGENCY, id);
                    list.add(new ShortcutInfo.Builder(MainActivity.this, "em-" + id)
                            .setShortLabel(label.length() > 25 ? label.substring(0, 25) : label)
                            .setLongLabel(label)
                            .setIcon(Icon.createWithResource(MainActivity.this, R.mipmap.ic_launcher))
                            .setIntent(in)
                            .setRank(i)
                            .build());
                }
                sm.setDynamicShortcuts(list);
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void printHtml(final String html, final String job) {
            runOnUiThread(() -> MainActivity.this.printHtml(html, job == null || job.isEmpty() ? "Rezerva" : job));
        }

        // ---------- password-protected backup ----------

        @JavascriptInterface
        public String backupStatus() { return bk.status(); }

        @JavascriptInterface
        public boolean backupSetPassword(String pw) { return bk.setPassword(pw); }

        @JavascriptInterface
        public void backupForget() { bk.forget(); }

        @JavascriptInterface
        public void backupChooseFolder() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                try {
                    startActivityForResult(i, REQ_BK_FOLDER);
                } catch (Exception e) {
                    js("window.onBackupFolder && window.onBackupFolder(null)");
                }
            });
        }

        @JavascriptInterface
        public void backupRun(String state, String leaf) { runBackup(state, leaf, null); }

        @JavascriptInterface
        public void backupSaveCopy(final String state, final String leaf) {
            runOnUiThread(() -> {
                copyState = state;
                copyLeaf = leaf;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/octet-stream");
                i.putExtra(Intent.EXTRA_TITLE, BackupManager.fileName());
                try {
                    startActivityForResult(i, REQ_BK_COPY);
                } catch (Exception e) {
                    copyState = null;
                    js("window.onBackupDone && window.onBackupDone(false,null,true,0)");
                }
            });
        }

        @JavascriptInterface
        public void backupReveal(final String title, final String purpose) {
            runOnUiThread(() -> {
                revealPurpose = purpose;
                if (bk.password() == null) { deliverReveal(null); return; }
                confirmIdentity(title == null || title.isEmpty() ? "Rezerva" : title);
            });
        }

        @JavascriptInterface
        public void backupRestore(final String pw) {
            final byte[] file = pendingRestore;
            io.execute(() -> {
                if (file == null) { js("window.onBackupRestoreFail && window.onBackupRestoreFail('format')"); return; }
                try {
                    String[] r = BackupManager.restore(file, pw, leafletDir());
                    pendingRestore = null;
                    js("window.onBackupRestored && window.onBackupRestored(" + JSONObject.quote(r[0]) + "," + JSONObject.quote(r[1]) + ")");
                } catch (BackupCodec.BadPassword e) {
                    js("window.onBackupRestoreFail && window.onBackupRestoreFail('pw')");
                } catch (Throwable e) {
                    js("window.onBackupRestoreFail && window.onBackupRestoreFail('format')");
                }
            });
        }

        @JavascriptInterface
        public void backupRestoreCancel() { pendingRestore = null; }

        @JavascriptInterface
        public void importFile() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
                try {
                    startActivityForResult(i, REQ_IMPORT);
                } catch (Exception ignored) {
                }
            });
        }
    }
}
