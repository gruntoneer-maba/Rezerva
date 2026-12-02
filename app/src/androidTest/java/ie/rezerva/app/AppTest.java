package ie.rezerva.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;

import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.core.app.ApplicationProvider;
import androidx.test.espresso.Espresso;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.rule.GrantPermissionRule;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.RuleChain;
import org.junit.rules.TestRule;
import org.junit.runner.RunWith;

import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Runs the real app (WebView + Java bridge) on an emulator. The web-app logic itself is covered in
 * much more detail by tests/web; these tests check the parts only a real Android device has.
 */
@RunWith(AndroidJUnit4.class)
public class AppTest {

    @Rule
    public TestRule notifications = Build.VERSION.SDK_INT >= 33
            ? GrantPermissionRule.grant(Manifest.permission.POST_NOTIFICATIONS)
            : RuleChain.emptyRuleChain();

    private Context ctx;
    private ActivityScenario<MainActivity> sc;

    @Before
    public void clean() {
        ctx = ApplicationProvider.getApplicationContext();
        for (String n : new String[]{"state.json", "state.json.bak", "state.json.tmp"}) new File(ctx.getFilesDir(), n).delete();
        ctx.getSharedPreferences("reminders", Context.MODE_PRIVATE).edit().clear().commit();
    }

    private static WebView findWebView(View v) {
        if (v instanceof WebView) return (WebView) v;
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) {
            WebView w = findWebView(((ViewGroup) v).getChildAt(i));
            if (w != null) return w;
        }
        return null;
    }

    /**
     * Runs JavaScript in the page (through WebView.evaluateJavascript, which the page's content
     * security policy allows because it comes from the app itself) and returns the result as a string.
     */
    private String js(String code) throws InterruptedException {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> out = new AtomicReference<>();
        sc.onActivity(a -> {
            WebView w = findWebView(a.getWindow().getDecorView());
            if (w == null) { out.set(null); done.countDown(); return; }
            w.evaluateJavascript("(function(){ return String(" + code + "); })()", v -> { out.set(v); done.countDown(); });
        });
        if (!done.await(10, TimeUnit.SECONDS)) throw new AssertionError("JavaScript timed out: " + code);
        String v = out.get();
        if (v == null || "null".equals(v)) return "";
        try { return new JSONArray("[" + v + "]").getString(0); } catch (Exception e) { return v; }
    }

    /** Waits until the page has started (tabs rendered). */
    private void waitForApp() throws InterruptedException {
        for (int i = 0; i < 80; i++) {
            if ("true".equals(js("!!document.querySelector('#tabs button')"))) return;
            Thread.sleep(250);
        }
        throw new AssertionError("App did not start");
    }

    private void click(String selector) throws InterruptedException {
        js("(document.querySelector('" + selector + "').click(), 1)");
    }

    private JSONObject saved() throws Exception {
        String s = Store.read(ctx);
        assertTrue("state saved", s != null && s.startsWith("{"));
        return new JSONObject(s);
    }

    private static double qty(JSONObject state, String id) throws Exception {
        JSONObject it = state.getJSONObject("items").optJSONObject(id);
        if (it == null) return 0;
        double a = 0;
        JSONObject inc = it.optJSONObject("inc"), dec = it.optJSONObject("dec");
        if (inc != null) for (java.util.Iterator<String> k = inc.keys(); k.hasNext(); ) a += inc.getDouble(k.next());
        if (dec != null) for (java.util.Iterator<String> k = dec.keys(); k.hasNext(); ) a -= dec.getDouble(k.next());
        return a;
    }

    @Test
    public void startsSavesAndRestoresData() throws Exception {
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            click("[data-tab=stock]");
            click("[data-item=i49]");
            js("(function(){var e=document.getElementById('f-cur'); e.value='12'; e.dispatchEvent(new Event('input',{bubbles:true})); return 1;})()");
            click("[data-close]");
            js("(window.appFlush(), 1)");
            assertEquals(12.0, qty(saved(), "i49"), 0.001);
        }
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            click("[data-tab=stock]");
            assertTrue(js("document.querySelector('[data-item=i49] .sub .t').textContent").startsWith("12 "));
        }
    }

    @Test
    public void unreadableDataIsNotOverwritten() throws Exception {
        File f = new File(ctx.getFilesDir(), "state.json");
        try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write("{\"v\":2, broken".getBytes("UTF-8")); }
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            assertEquals("true", js("!!document.querySelector('[data-start-fresh]')"));
            Thread.sleep(500);
            assertEquals("{\"v\":2, broken", Store.read(ctx));
        }
    }

    @Test
    public void backNeverEndsEmergencyMode() throws Exception {
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            js("(window.onEmShortcut('power'), 1)");
            Thread.sleep(800);
            js("(function(){var c=document.querySelector('.sheet [data-close]'); if(c) c.click(); return 1;})()");
            assertEquals("dark", js("document.documentElement.getAttribute('data-theme')"));
            Espresso.pressBackUnconditionally();
            Thread.sleep(800);
            assertEquals(Lifecycle.State.RESUMED, sc.getState());
            assertEquals("true", js("document.documentElement.classList.contains('em-on')"));
            Espresso.pressBackUnconditionally();
            Thread.sleep(1500);
            assertNotEquals("second Back minimises, never closes", Lifecycle.State.DESTROYED, sc.getState());
            assertTrue(saved().getJSONObject("em").getBoolean("on"));
        }
    }

    @Test
    public void emergencyShortcutOpensEmergencyMode() throws Exception {
        Intent i = new Intent(ctx, MainActivity.class).setAction(MainActivity.ACTION_EMERGENCY).putExtra(MainActivity.EXTRA_EMERGENCY, "flood");
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            // The same path a long-press shortcut takes when the app is already running.
            // (ActivityScenario tracks the activity by its starting intent, so put that back afterwards.)
            sc.onActivity(a -> { Intent orig = a.getIntent(); a.onNewIntent(i); a.setIntent(orig); });
            Thread.sleep(800);
            js("(window.appFlush(), 1)");
            JSONObject em = saved().getJSONObject("em");
            assertTrue(em.getBoolean("on"));
            assertEquals("flood", em.getString("type"));
        }
    }

    @Test
    public void bridgeBasics() throws Exception {
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            String id1 = js("AndroidBridge.installId()"), id2 = js("AndroidBridge.installId()");
            assertFalse(id1.isEmpty());
            assertEquals(id1, id2);
            assertTrue(js("AndroidBridge.battery()").contains("\"level\""));
            assertTrue(js("AndroidBridge.qrMatrix('RZV|ab|1|1|x')").matches("\\d+:[01]+"));
            // The page may not navigate away to local files (the bridge stays with the app's own page).
            js("(location.href='file:///sdcard/Download/x.html', 1)");
            Thread.sleep(800);
            assertTrue(js("location.href").startsWith("file:///android_asset/www/"));
        }
    }

    @Test
    public void contentStaysClearOfSystemBars() throws Exception {
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            sc.onActivity(a -> {
                View root = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
                if (Build.VERSION.SDK_INT >= 35) assertTrue("top inset applied", root.getPaddingTop() > 0);
            });
        }
    }

    /** Wait briefly after a navigation event so WebView can complete its DOM/layout work. */
    private void settleUi() throws InterruptedException {
        Thread.sleep(150);
    }

    /** Opens every screen in every language and fails on any JavaScript error (WebView versions differ by phone). */
    @Test
    public void everyScreenOpensWithoutErrors() throws Exception {
        try (ActivityScenario<MainActivity> s0 = ActivityScenario.launch(MainActivity.class)) {
            sc = s0;
            waitForApp();
            js("(window.__errs = [], window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); }), 1)");

            String[] langs = {"en", "ga", "ro", "pl", "uk"};
            String[] tabs = {"home", "stock", "meds", "rations", "monthly", "guide"};
            String[] sections = {"skills", "scen", "bags", "fam", "maint", "print"};
            int seen = 0;

            // Keep each evaluateJavascript call small. A single large script previously navigated
            // the entire app in one WebView task and could exceed evaluateJavascript's callback timeout.
            for (String lang : langs) {
                js("(function(){var s=document.getElementById('langsel'); if(!s) return 0; s.value='"
                        + lang + "'; s.dispatchEvent(new Event('change',{bubbles:true})); return 1;})()");
                settleUi();

                for (String tab : tabs) {
                    if ("true".equals(js("!!document.querySelector('[data-tab=" + tab + "]')"))) {
                        click("[data-tab=" + tab + "]");
                        seen++;
                        settleUi();
                    }
                    js("(function(){document.querySelectorAll('details').forEach(function(d){d.open=true;}); return 1;})()");
                }

                click("#gear");
                seen++;
                settleUi();
                click("#helpbtn");
                seen++;
                settleUi();
                click("#helpbtn");
                settleUi();

                click("[data-tab=guide]");
                settleUi();
                for (String section : sections) {
                    if ("true".equals(js("!!document.querySelector('[data-open-sub=" + section + "]')"))) {
                        click("[data-open-sub=" + section + "]");
                        seen++;
                        settleUi();
                        click("[data-sub-back]");
                        settleUi();
                    }
                }

                click("[data-tab=stock]");
                settleUi();
                click("[data-item=i49]");
                settleUi();
                click("[data-close]");
                settleUi();
            }

            assertTrue("screens visited across five languages: " + seen, seen >= 5 * 14);

            // Exercise emergency mode and its translated labels separately from the navigation walk.
            js("(window.onEmShortcut('power'), 1)");
            settleUi();
            for (String lang : langs) {
                js("(function(){var s=document.getElementById('langsel'); if(!s) return 0; s.value='"
                        + lang + "'; s.dispatchEvent(new Event('change',{bubbles:true})); return 1;})()");
                settleUi();
            }
            js("(function(){var c=document.querySelector('.sheet [data-close]'); if(c) c.click(); return 1;})()");
            settleUi();

            assertEquals("JavaScript errors", "[]", js("JSON.stringify(window.__errs)"));
            assertEquals("no sideways scrolling", "true", js("document.documentElement.scrollWidth <= window.innerWidth"));
        }
    }

    @Test
    public void expiryReminderIsPosted() throws Exception {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, 3);
        String exp = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
        Store.write(ctx, "{\"v\":2,\"lang\":\"en\",\"settings\":{\"remind\":{\"on\":true,\"d1\":30,\"d2\":7,\"hour\":9}},"
                + "\"remindList\":[{\"id\":\"i49\",\"name\":\"Canned fish\",\"exp\":\"" + exp + "\"},{\"id\":\"bad\",\"name\":\"x\",\"exp\":\"20x6-1-1\"}]}");
        Reminders.check(ctx);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        // Notifications are posted asynchronously: wait up to 5 s for it to appear.
        boolean found = false;
        for (int t = 0; t < 25 && !found; t++) {
            for (StatusBarNotification n : nm.getActiveNotifications()) if (n.getId() == 1800) found = true;
            if (!found) Thread.sleep(200);
        }
        assertTrue("expiry notification shown (a bad date must not stop the check)", found);
        nm.cancelAll();
    }
}
