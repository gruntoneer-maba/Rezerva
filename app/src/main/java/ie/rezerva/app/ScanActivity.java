package ie.rezerva.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.ResultPoint;
import com.journeyapps.barcodescanner.BarcodeCallback;
import com.journeyapps.barcodescanner.BarcodeResult;
import com.journeyapps.barcodescanner.DecoratedBarcodeView;
import com.journeyapps.barcodescanner.DefaultDecoderFactory;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Continuous QR scanner for the animated sync codes. Each code reads "RZV|session|index|total|data";
 * when every part of one session has been seen, the joined data is returned to MainActivity.
 */
public class ScanActivity extends Activity {
    static final String EXTRA_PAYLOAD = "payload";
    private static final int REQ_CAMERA = 51;

    private DecoratedBarcodeView scanner;
    private final Map<Integer, String> parts = new HashMap<>();
    private String session;
    private int total;
    private String lang;
    private org.json.JSONObject st;
    private boolean finished;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        lang = getIntent().getStringExtra("lang");
        scanner = new DecoratedBarcodeView(this);
        setContentView(scanner);
        scanner.getBarcodeView().setDecoderFactory(new DefaultDecoderFactory(Collections.singletonList(BarcodeFormat.QR_CODE)));
        st = Reminders.state(this);
        scanner.setStatusText(Reminders.nt(st, "scanPoint", Reminders.t(lang, "Point the camera at the QR codes on the other phone", "Îndreptați camera spre codurile QR de pe celălalt telefon",
                "Skieruj aparat na kody QR na drugim telefonie", "Наведіть камеру на QR-коди на іншому телефоні", "Dírigh an ceamara ar na cóid QR ar an bhfón eile")));
        scanner.decodeContinuous(new BarcodeCallback() {
            @Override
            public void barcodeResult(BarcodeResult result) {
                onCode(result.getText());
            }

            @Override
            public void possibleResultPoints(List<ResultPoint> resultPoints) {
            }
        });
        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
        }
    }

    private boolean hasCamera() {
        return checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (hasCamera()) scanner.resume();
    }

    @Override
    protected void onPause() {
        super.onPause();
        scanner.pause();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != REQ_CAMERA) return;
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            scanner.resume();
        } else {
            setResult(RESULT_CANCELED);
            finish();
        }
    }

    private void onCode(String text) {
        if (finished || text == null) return;
        String[] a = text.split("\\|", 5);
        if (a.length != 5 || !"RZV".equals(a[0])) {
            scanner.setStatusText(Reminders.nt(st, "scanNot", Reminders.t(lang, "That is not a Rezerva code", "Acesta nu este un cod Rezerva", "To nie jest kod Rezerva", "Це не код Rezerva", "Ní cód Rezerva é sin")));
            return;
        }
        int index, count;
        try {
            index = Integer.parseInt(a[2]);
            count = Integer.parseInt(a[3]);
        } catch (NumberFormatException e) {
            return;
        }
        if (count < 1 || count > 500 || index < 1 || index > count) return;
        if (!a[1].equals(session)) {
            session = a[1];
            parts.clear();
            total = count;
        }
        parts.put(index, a[4]);
        scanner.setStatusText(Reminders.nt(st, "scanRead", Reminders.t(lang, "Codes read: ", "Coduri citite: ", "Odczytane kody: ", "Зчитано кодів: ", "Cóid léite: ") + parts.size() + " / " + total, parts.size(), total));
        if (parts.size() < total) return;
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= total; i++) {
            String p = parts.get(i);
            if (p == null) return;
            sb.append(p);
        }
        finished = true;
        setResult(RESULT_OK, new Intent().putExtra(EXTRA_PAYLOAD, sb.toString()));
        finish();
    }
}
