package ie.rezerva.app;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import javax.crypto.AEADBadTagException;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * The password-protected backup file (.rzb), the same on Android and iPhone.
 *
 * File:      "RZB1" | iterations (uint32, big-endian) | salt (16) | nonce (12) | AES-256-GCM ciphertext + 16-byte tag
 *            The first 36 bytes (the header) are authenticated as additional data.
 * Key:       PBKDF2-HMAC-SHA256 of the password's UTF-8 bytes, 32 bytes.
 * Plaintext: "RZC1" then entries: name length (uint16) | name (UTF-8) | data length (uint32) | data.
 *            "state.json" holds the app data; "leaflets/<file>" hold the medicine leaflets and photos.
 *
 * Plain Java only (no Android classes), so the format is tested on a computer too.
 */
final class BackupCodec {
    static final byte[] MAGIC = {'R', 'Z', 'B', '1'};
    static final byte[] CONTAINER = {'R', 'Z', 'C', '1'};
    /** OWASP 2023 figure for PBKDF2-HMAC-SHA256. Older files (210 000) still open: the count is in the header. */
    static final int ITERATIONS = 600_000;
    static final int HEADER = 4 + 4 + 16 + 12;
    private static final int MAX_ITERATIONS = 5_000_000;

    /** Wrong password, or the file was changed or damaged (GCM can't tell these apart). */
    static final class BadPassword extends Exception {
        BadPassword() { super("bad password"); }
    }

    /** Not a backup file, or one from a newer version. */
    static final class BadFormat extends Exception {
        BadFormat(String m) { super(m); }
    }

    static final class Entry {
        final String name;
        final byte[] data;
        Entry(String name, byte[] data) { this.name = name; this.data = data; }
    }

    private BackupCodec() {}

    static boolean looksLikeBackup(byte[] head) {
        return head != null && head.length >= 4 && head[0] == 'R' && head[1] == 'Z' && head[2] == 'B' && head[3] == '1';
    }

    static byte[] pack(List<Entry> entries) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(CONTAINER, 0, 4);
        for (Entry e : entries) {
            byte[] n = e.name.getBytes(StandardCharsets.UTF_8);
            if (n.length > 0xFFFF) throw new IllegalArgumentException("name too long");
            out.write((n.length >>> 8) & 0xFF);
            out.write(n.length & 0xFF);
            out.write(n, 0, n.length);
            int len = e.data.length;
            out.write((len >>> 24) & 0xFF);
            out.write((len >>> 16) & 0xFF);
            out.write((len >>> 8) & 0xFF);
            out.write(len & 0xFF);
            out.write(e.data, 0, len);
        }
        return out.toByteArray();
    }

    static List<Entry> unpack(byte[] b) throws BadFormat {
        if (b.length < 4 || b[0] != 'R' || b[1] != 'Z' || b[2] != 'C' || b[3] != '1') throw new BadFormat("container");
        List<Entry> list = new ArrayList<>();
        int p = 4;
        while (p < b.length) {
            if (list.size() >= 100_000) throw new BadFormat("too many entries");
            if (p + 2 > b.length) throw new BadFormat("truncated");
            int nl = ((b[p] & 0xFF) << 8) | (b[p + 1] & 0xFF);
            p += 2;
            if (p + nl + 4 > b.length) throw new BadFormat("truncated");
            String name = new String(b, p, nl, StandardCharsets.UTF_8);
            p += nl;
            long dl = ((long) (b[p] & 0xFF) << 24) | ((b[p + 1] & 0xFF) << 16) | ((b[p + 2] & 0xFF) << 8) | (b[p + 3] & 0xFF);
            p += 4;
            if (dl > b.length - p) throw new BadFormat("truncated");
            list.add(new Entry(name, Arrays.copyOfRange(b, p, p + (int) dl)));
            p += (int) dl;
        }
        return list;
    }

    static byte[] seal(byte[] plain, String password) throws GeneralSecurityException {
        SecureRandom rnd = new SecureRandom();
        byte[] salt = new byte[16];
        byte[] nonce = new byte[12];
        rnd.nextBytes(salt);
        rnd.nextBytes(nonce);
        return seal(plain, password, salt, nonce, ITERATIONS);
    }

    static byte[] seal(byte[] plain, String password, byte[] salt, byte[] nonce, int iterations) throws GeneralSecurityException {
        ByteBuffer h = ByteBuffer.allocate(HEADER);
        h.put(MAGIC).putInt(iterations).put(salt).put(nonce);
        byte[] header = h.array();
        byte[] key = pbkdf2(password, salt, iterations);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
        c.updateAAD(header);
        byte[] body = c.doFinal(plain);
        Arrays.fill(key, (byte) 0);
        byte[] out = new byte[HEADER + body.length];
        System.arraycopy(header, 0, out, 0, HEADER);
        System.arraycopy(body, 0, out, HEADER, body.length);
        return out;
    }

    static byte[] open(byte[] file, String password) throws BadPassword, BadFormat, GeneralSecurityException {
        if (!looksLikeBackup(file) || file.length < HEADER + 16) throw new BadFormat("not a backup");
        ByteBuffer h = ByteBuffer.wrap(file, 0, HEADER);
        h.position(4);
        int iterations = h.getInt();
        if (iterations < 1000 || iterations > MAX_ITERATIONS) throw new BadFormat("iterations");
        byte[] salt = Arrays.copyOfRange(file, 8, 24);
        byte[] nonce = Arrays.copyOfRange(file, 24, 36);
        byte[] key = pbkdf2(password, salt, iterations);
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
            c.updateAAD(file, 0, HEADER);
            return c.doFinal(file, HEADER, file.length - HEADER);
        } catch (AEADBadTagException e) {
            throw new BadPassword();
        } finally {
            Arrays.fill(key, (byte) 0);
        }
    }

    /** PBKDF2-HMAC-SHA256 for one 32-byte block, over the password's UTF-8 bytes (the same on every platform). */
    static byte[] pbkdf2(String password, byte[] salt, int iterations) throws GeneralSecurityException {
        byte[] pw = password.getBytes(StandardCharsets.UTF_8);
        Mac mac = Mac.getInstance("HmacSHA256");
        // HMAC needs a non-empty key in some providers; the app never allows an empty password anyway.
        mac.init(new SecretKeySpec(pw.length == 0 ? new byte[1] : pw, "HmacSHA256"));
        Arrays.fill(pw, (byte) 0);
        mac.update(salt);
        mac.update(new byte[]{0, 0, 0, 1});
        byte[] u = mac.doFinal();
        byte[] t = u.clone();
        for (int i = 1; i < iterations; i++) {
            u = mac.doFinal(u);
            for (int j = 0; j < t.length; j++) t[j] ^= u[j];
        }
        return t;
    }
}
