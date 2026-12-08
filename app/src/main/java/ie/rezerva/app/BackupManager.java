package ie.rezerva.app;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.KeyStore;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * The automatic, password-protected backup: the app data plus every leaflet and photo, sealed with
 * BackupCodec and written to a folder the person chose. Settings and the password live in the
 * no-backup folder, so they are never copied to Google's backup; the password is encrypted with a
 * key kept in the Android Keystore (it can't be taken off the phone).
 */
final class BackupManager {
    static final String PREFIX = "rezerva-backup-";
    static final String EXT = ".rzb";
    static final int KEEP = 4;
    private static final String KEY_ALIAS = "rz_backup_password";
    private static final Pattern SAFE_NAME = Pattern.compile("[A-Za-z0-9._-]{1,120}");
    /** Leaflets are photos or PDFs (".bin" for the rare unknown type the app saved earlier). */
    private static final Pattern LEAF_EXT = Pattern.compile("(?i).*\\.(pdf|png|jpe?g|webp|gif|heic|heif|bin)");

    /** A plain file name of a photo or PDF: no folders, not hidden, no executable or web-page types. */
    static boolean isLeafletName(String n) {
        return n != null && SAFE_NAME.matcher(n).matches() && !n.startsWith(".") && !n.endsWith(".part") && LEAF_EXT.matcher(n).matches();
    }

    private final Context ctx;

    BackupManager(Context ctx) { this.ctx = ctx.getApplicationContext(); }

    // ---------- settings (folder, last backup) ----------

    private File prefsFile() { return new File(ctx.getNoBackupFilesDir(), "backup.json"); }
    private File pwFile() { return new File(ctx.getNoBackupFilesDir(), "backup.pw"); }

    synchronized JSONObject prefs() {
        try {
            File f = prefsFile();
            if (f.exists()) return new JSONObject(new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8));
        } catch (Exception ignored) {
        }
        return new JSONObject();
    }

    synchronized void savePrefs(JSONObject o) {
        try {
            File tmp = new File(ctx.getNoBackupFilesDir(), "backup.json.tmp");
            Files.write(tmp.toPath(), o.toString().getBytes(StandardCharsets.UTF_8));
            if (!tmp.renameTo(prefsFile())) Files.write(prefsFile().toPath(), o.toString().getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {
        }
    }

    /** {"folder": name or null, "pw": bool, "last": ms, "size": bytes, "err": text or null} */
    String status() {
        JSONObject p = prefs(), o = new JSONObject();
        try {
            Uri tree = treeUri();
            o.put("folder", tree == null ? JSONObject.NULL : p.optString("folderName", "…"));
            o.put("pw", pwFile().exists());
            o.put("last", p.optLong("last", 0));
            o.put("size", p.optLong("size", 0));
            o.put("err", p.has("err") ? p.optString("err") : JSONObject.NULL);
        } catch (Exception ignored) {
        }
        return o.toString();
    }

    Uri treeUri() {
        String s = prefs().optString("tree", "");
        if (s.isEmpty()) return null;
        Uri u = Uri.parse(s);
        // The permission can be lost if the folder was deleted or the provider app removed.
        for (android.content.UriPermission p : ctx.getContentResolver().getPersistedUriPermissions()) {
            if (p.getUri().equals(u) && p.isWritePermission()) return u;
        }
        return null;
    }

    /** Keeps write access to the chosen folder across restarts and forgets the previous one. */
    String setFolder(Uri tree) {
        ContentResolver cr = ctx.getContentResolver();
        cr.takePersistableUriPermission(tree, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        JSONObject p = prefs();
        String old = p.optString("tree", "");
        if (!old.isEmpty() && !old.equals(tree.toString())) {
            try { cr.releasePersistableUriPermission(Uri.parse(old), Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); } catch (Exception ignored) {}
        }
        String name = displayName(DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree)));
        try {
            p.put("tree", tree.toString());
            p.put("folderName", name == null ? "…" : name);
            p.remove("err");
        } catch (Exception ignored) {
        }
        savePrefs(p);
        return name;
    }

    /** Turns the automatic backup off: forgets the folder and the password. Backups already made stay where they are. */
    void forget() {
        JSONObject p = prefs();
        String old = p.optString("tree", "");
        if (!old.isEmpty()) {
            try { ctx.getContentResolver().releasePersistableUriPermission(Uri.parse(old), Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); } catch (Exception ignored) {}
        }
        savePrefs(new JSONObject());
        //noinspection ResultOfMethodCallIgnored
        pwFile().delete();
    }

    private String displayName(Uri doc) {
        try (Cursor c = ctx.getContentResolver().query(doc, new String[]{DocumentsContract.Document.COLUMN_DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (Exception ignored) {
        }
        return null;
    }

    // ---------- password (encrypted with a Keystore key) ----------

    private SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        KeyStore.Entry e = ks.getEntry(KEY_ALIAS, null);
        if (e instanceof KeyStore.SecretKeyEntry) return ((KeyStore.SecretKeyEntry) e).getSecretKey();
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return g.generateKey();
    }

    synchronized boolean setPassword(String pw) {
        if (pw == null || pw.length() < 8 || pw.length() > 200) return false;
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, key());
            byte[] iv = c.getIV();
            byte[] ct = c.doFinal(pw.getBytes(StandardCharsets.UTF_8));
            byte[] out = new byte[1 + iv.length + ct.length];
            out[0] = (byte) iv.length;
            System.arraycopy(iv, 0, out, 1, iv.length);
            System.arraycopy(ct, 0, out, 1 + iv.length, ct.length);
            File tmp = new File(ctx.getNoBackupFilesDir(), "backup.pw.tmp");
            Files.write(tmp.toPath(), out);
            return tmp.renameTo(pwFile());
        } catch (Exception e) {
            return false;
        }
    }

    synchronized String password() {
        try {
            File f = pwFile();
            if (!f.exists()) return null;
            byte[] b = Files.readAllBytes(f.toPath());
            int n = b[0] & 0xFF;
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, java.util.Arrays.copyOfRange(b, 1, 1 + n)));
            return new String(c.doFinal(b, 1 + n, b.length - 1 - n), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    // ---------- making a backup ----------

    /** The sealed file: app data plus the listed leaflet files that exist. */
    byte[] build(String stateJson, String leafJson, File leafDir, String pw) throws Exception {
        List<BackupCodec.Entry> e = new ArrayList<>();
        e.add(new BackupCodec.Entry("state.json", stateJson.getBytes(StandardCharsets.UTF_8)));
        JSONArray names = new JSONArray(leafJson == null || leafJson.isEmpty() ? "[]" : leafJson);
        for (int i = 0; i < names.length(); i++) {
            String n = names.optString(i);
            if (!isLeafletName(n)) continue;
            File f = new File(leafDir, n);
            if (f.isFile()) e.add(new BackupCodec.Entry("leaflets/" + n, Files.readAllBytes(f.toPath())));
        }
        return BackupCodec.seal(BackupCodec.pack(e), pw);
    }

    static String fileName() {
        return PREFIX + new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date()) + EXT;
    }

    /** Writes today's backup into the chosen folder and keeps the newest four. Returns the size. */
    long writeToFolder(byte[] data) throws Exception {
        Uri tree = treeUri();
        if (tree == null) throw new Exception("folder");
        ContentResolver cr = ctx.getContentResolver();
        String parentId = DocumentsContract.getTreeDocumentId(tree);
        Uri parent = DocumentsContract.buildDocumentUriUsingTree(tree, parentId);
        String name = fileName();
        List<String[]> kids = children(tree, parentId);
        Uri target = null;
        for (String[] k : kids) if (name.equals(k[1])) target = DocumentsContract.buildDocumentUriUsingTree(tree, k[0]);
        if (target == null) target = DocumentsContract.createDocument(cr, parent, "application/octet-stream", name);
        if (target == null) throw new Exception("create");
        try (OutputStream os = cr.openOutputStream(target, "wt")) {
            if (os == null) throw new Exception("write");
            os.write(data);
        }
        // Keep the newest few; older ones are removed (names sort by date).
        List<String[]> ours = new ArrayList<>();
        for (String[] k : children(tree, parentId)) if (k[1] != null && k[1].startsWith(PREFIX) && k[1].endsWith(EXT)) ours.add(k);
        Collections.sort(ours, (a, b) -> b[1].compareTo(a[1]));
        for (int i = KEEP; i < ours.size(); i++) {
            try { DocumentsContract.deleteDocument(cr, DocumentsContract.buildDocumentUriUsingTree(tree, ours.get(i)[0])); } catch (Exception ignored) {}
        }
        return data.length;
    }

    private List<String[]> children(Uri tree, String parentId) {
        List<String[]> out = new ArrayList<>();
        Uri q = DocumentsContract.buildChildDocumentsUriUsingTree(tree, parentId);
        try (Cursor c = ctx.getContentResolver().query(q, new String[]{DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME}, null, null, null)) {
            while (c != null && c.moveToNext()) out.add(new String[]{c.getString(0), c.getString(1)});
        } catch (Exception ignored) {
        }
        return out;
    }

    void recordResult(long size, String err) {
        JSONObject p = prefs();
        try {
            if (err == null) { p.put("last", System.currentTimeMillis()); p.put("size", size); p.remove("err"); }
            else p.put("err", err);
        } catch (Exception ignored) {
        }
        savePrefs(p);
    }

    // ---------- restoring ----------

    /** Opens a backup and puts its leaflets in leafDir. Returns [state json, JSON array of leaflet names]. */
    static String[] restore(byte[] file, String pw, File leafDir) throws Exception {
        List<BackupCodec.Entry> e = BackupCodec.unpack(BackupCodec.open(file, pw));
        String state = null;
        JSONArray names = new JSONArray();
        for (BackupCodec.Entry x : e) {
            if ("state.json".equals(x.name)) { state = new String(x.data, StandardCharsets.UTF_8); continue; }
            if (!x.name.startsWith("leaflets/")) continue;
            String n = x.name.substring(9);
            if (!isLeafletName(n)) continue;
            File f = new File(leafDir, n);
            if (!f.exists() || f.length() != x.data.length) {
                File tmp = new File(leafDir, n + ".part");
                Files.write(tmp.toPath(), x.data);
                if (!tmp.renameTo(f)) { //noinspection ResultOfMethodCallIgnored
                    tmp.delete(); continue; }
            }
            names.put(n);
        }
        if (state == null) throw new BackupCodec.BadFormat("no state");
        return new String[]{state, names.toString()};
    }
}
