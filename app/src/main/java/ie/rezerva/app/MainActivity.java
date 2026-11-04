package ie.rezerva.app;

import android.Manifest;
import android.app.Activity;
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

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.util.EnumMap;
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

    private WebView web;
    private String pendingExport;
    private boolean pageReady = false;
    private String pendingIncoming;
    private String leafMed;
    private File leafPhoto;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        setContentView(web);

        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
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
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                pageReady = true;
                if (pendingIncoming != null) {
                    String t = pendingIncoming;
                    pendingIncoming = null;
                    deliverIncoming(t);
                }
            }
        });
        web.loadUrl("file:///android_asset/www/index.html");

        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
        }
        Reminders.scheduleFromState(this);
        handleIncomingIntent(getIntent());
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
        Uri uri = null;
        if (Intent.ACTION_VIEW.equals(action)) {
            uri = intent.getData();
        } else if (Intent.ACTION_SEND.equals(action)) {
            Object extra = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (extra instanceof Uri) uri = (Uri) extra;
            if (uri == null) {
                String text = intent.getStringExtra(Intent.EXTRA_TEXT);
                if (text != null) deliverIncoming(text);
                return;
            }
        }
        if (uri == null) return;
        try {
            deliverIncoming(readText(uri));
        } catch (Exception e) {
            deliverIncoming("");
        }
        intent.setAction(Intent.ACTION_MAIN);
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
            while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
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

    @Override
    public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.appBack ? window.appBack() : false", value -> {
            if (!"true".equals(value)) finish();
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
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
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
            try {
                deliverIncoming(readText(uri));
            } catch (Exception e) {
                deliverIncoming("");
            }
        } else if (requestCode == REQ_LEAF_FILE) {
            String med = leafMed;
            if (uri == null || med == null) return;
            try {
                String mime = getContentResolver().getType(uri);
                if (mime == null) mime = "application/octet-stream";
                String ext = mime.equals("application/pdf") ? ".pdf" : mime.equals("image/png") ? ".png" : mime.startsWith("image/") ? ".jpg" : ".bin";
                File f = new File(leafletDir(), safe(med) + "-" + System.currentTimeMillis() + ext);
                try (InputStream is = getContentResolver().openInputStream(uri); FileOutputStream out = new FileOutputStream(f)) {
                    if (is == null) throw new Exception("No input stream");
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = is.read(buf)) > 0) out.write(buf, 0, n);
                }
                js("window.onLeafletAdded && window.onLeafletAdded(" + JSONObject.quote(med) + "," + JSONObject.quote(f.getName()) + "," + JSONObject.quote(mime) + ")");
            } catch (Exception e) {
                js("window.onLeafletError && window.onLeafletError()");
            }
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
        @JavascriptInterface
        public String load() {
            return Store.read(MainActivity.this);
        }

        @JavascriptInterface
        public void save(String json) {
            Store.write(MainActivity.this, json);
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
                    File f = new File(dir, name);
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
                    File f = new File(leafletDir(), file);
                    Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent v = new Intent(Intent.ACTION_VIEW);
                    v.setDataAndType(u, mime);
                    v.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(v);
                } catch (Exception e) {
                    js("window.onLeafletError && window.onLeafletError()");
                }
            });
        }

        @JavascriptInterface
        public void deleteLeaflet(String file) {
            if (file == null || file.contains("/") || file.contains("..")) return;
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

        @JavascriptInterface
        public void printHtml(final String html, final String job) {
            runOnUiThread(() -> MainActivity.this.printHtml(html, job == null || job.isEmpty() ? "Rezerva" : job));
        }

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
