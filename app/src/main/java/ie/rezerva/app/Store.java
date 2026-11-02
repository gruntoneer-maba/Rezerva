package ie.rezerva.app;

import android.content.Context;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

/** The whole app state is one JSON document in internal storage. Writes go to a temp file first. */
final class Store {
    private static final String FILE = "state.json";
    private static final Object LOCK = new Object();

    private Store() {}

    static String read(Context c) {
        synchronized (LOCK) {
            File f = new File(c.getFilesDir(), FILE);
            if (!f.exists()) return null;
            try (FileInputStream in = new FileInputStream(f)) {
                byte[] b = new byte[(int) f.length()];
                int off = 0;
                while (off < b.length) {
                    int n = in.read(b, off, b.length - off);
                    if (n < 0) break;
                    off += n;
                }
                return new String(b, 0, off, StandardCharsets.UTF_8);
            } catch (Exception e) {
                return null;
            }
        }
    }

    static void write(Context c, String json) {
        if (json == null) return;
        synchronized (LOCK) {
            File dir = c.getFilesDir();
            File tmp = new File(dir, FILE + ".tmp");
            File f = new File(dir, FILE);
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                out.write(json.getBytes(StandardCharsets.UTF_8));
                out.getFD().sync();
            } catch (Exception e) {
                return;
            }
            if (!tmp.renameTo(f)) {
                f.delete();
                tmp.renameTo(f);
            }
        }
    }
}
