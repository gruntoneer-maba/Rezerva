package ie.rezerva.app;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

/** Test harness for BackupCodec, run by tests/web/backup-format.test.js. */
public final class BackupCli {
    /** The password comes from a UTF-8 file, so the test doesn't depend on how the shell encodes arguments. */
    private static String pw(String file) throws Exception { return new String(Files.readAllBytes(Paths.get(file)), java.nio.charset.StandardCharsets.UTF_8); }

    public static void main(String[] a) throws Exception {
        switch (a[0]) {
            case "make": {          // make <passwordFile> <out> name=file ...
                List<BackupCodec.Entry> e = new ArrayList<>();
                for (int i = 3; i < a.length; i++) {
                    int k = a[i].indexOf('=');
                    e.add(new BackupCodec.Entry(a[i].substring(0, k), Files.readAllBytes(Paths.get(a[i].substring(k + 1)))));
                }
                Files.write(Paths.get(a[2]), BackupCodec.seal(BackupCodec.pack(e), pw(a[1])));
                break;
            }
            case "read": {          // read <passwordFile> <in>  → one line per entry: name<TAB>size<TAB>hex(first 16 bytes)
                try {
                    for (BackupCodec.Entry e : BackupCodec.unpack(BackupCodec.open(Files.readAllBytes(Paths.get(a[2])), pw(a[1])))) {
                        StringBuilder hx = new StringBuilder();
                        for (int i = 0; i < Math.min(16, e.data.length); i++) hx.append(String.format("%02x", e.data[i]));
                        System.out.println(e.name + "\t" + e.data.length + "\t" + hx);
                    }
                } catch (BackupCodec.BadPassword x) {
                    System.out.println("BAD_PASSWORD");
                } catch (BackupCodec.BadFormat x) {
                    System.out.println("BAD_FORMAT " + x.getMessage());
                }
                break;
            }
            default:
                throw new IllegalArgumentException(a[0]);
        }
    }
}
