package ie.rezerva.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Daily expiry check: reads the saved state and posts one summary notification for newly due items. */
final class Reminders {
    static final String CHANNEL = "expiry";
    private static final int NOTIF_ID = 1800;
    private static final String PREFS = "reminders";
    private static final String KEY_SENT = "sent";

    private Reminders() {}

    private static PendingIntent alarmIntent(Context c) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.setAction(ReminderReceiver.ACTION_CHECK);
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c, int hour, boolean on) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = alarmIntent(c);
        am.cancel(pi);
        if (!on) return;
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, Math.max(0, Math.min(23, hour)));
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) cal.add(Calendar.DAY_OF_YEAR, 1);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
    }

    static void scheduleFromState(Context c) {
        int hour = 9;
        boolean on = true;
        try {
            String s = Store.read(c);
            if (s != null) {
                JSONObject r = new JSONObject(s).getJSONObject("settings").getJSONObject("remind");
                hour = r.optInt("hour", 9);
                on = r.optBoolean("on", true);
            }
        } catch (Exception ignored) {
        }
        schedule(c, hour, on);
    }

    /** The saved state, or null. */
    static JSONObject state(Context c) {
        try { String s = Store.read(c); return s == null ? null : new JSONObject(s); } catch (Exception e) { return null; }
    }

    /** A text the page saved for the chosen language (state "nt", any of the app's languages), with {n} and {t}
     *  filled in; the fallback (the built-in five languages) when the page hasn't saved it yet. */
    static String nt(JSONObject st, String key, String fallback, Object n, Object total) {
        JSONObject m = st == null ? null : st.optJSONObject("nt");
        String v = m == null ? "" : m.optString(key, "");
        if (v.isEmpty()) return fallback;
        return v.replace("{n}", String.valueOf(n)).replace("{t}", String.valueOf(total));
    }

    static String nt(JSONObject st, String key, String fallback) { return nt(st, key, fallback, "", ""); }

    /** Picks the text for the app language (en, ro, pl, uk, ga): the fallback for nt(). */
    static String t(String lang, String en, String ro, String pl, String uk, String ga) {
        if ("ga".equals(lang)) return ga;
        if ("ro".equals(lang)) return ro;
        if ("pl".equals(lang)) return pl;
        if ("uk".equals(lang)) return uk;
        return en;
    }

    private static void ensureChannel(Context c, String lang, JSONObject st) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL,
                nt(st, "chan", t(lang, "Supply expiry", "Expirarea proviziilor", "Ważność zapasów", "Терміни придатності запасів", "Dátaí éaga soláthairtí")), NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription(nt(st, "chanD", t(lang, "Reminders before stored supplies expire", "Mementouri înainte să expire proviziile",
                "Przypomnienia, zanim zapasy stracą ważność", "Нагадування, перш ніж мине термін придатності запасів", "Meabhrúcháin sula dtéann soláthairtí stóráilte as dáta")));
        nm.createNotificationChannel(ch);
    }

    private static boolean canNotify(Context c) {
        return Build.VERSION.SDK_INT < 33
                || c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }

    private static void post(Context c, String lang, JSONObject st, String title, List<String> lines) {
        if (!canNotify(c)) return;
        ensureChannel(c, lang, st);
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.InboxStyle style = new Notification.InboxStyle();
        int shown = 0;
        for (String l : lines) {
            if (shown++ >= 7) break;
            style.addLine(l);
        }
        if (lines.size() > 7) style.setSummaryText("+" + (lines.size() - 7));
        Notification n = new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_notif)
                .setContentTitle(title)
                .setContentText(lines.isEmpty() ? "" : lines.get(0))
                .setStyle(style)
                .setContentIntent(pi)
                .setAutoCancel(true)
                .build();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(NOTIF_ID, n);
    }

    static void showTest(Context c, String lang) {
        List<String> lines = new ArrayList<>();
        JSONObject st = state(c);
        lines.add(nt(st, "test", t(lang, "This is how expiry reminders will look.", "Așa vor arăta mementourile de expirare.",
                "Tak będą wyglądać przypomnienia o ważności.", "Так виглядатимуть нагадування про терміни.", "Seo mar a bheidh meabhrúcháin dáta éaga.")));
        post(c, lang, st, "Rezerva · test", lines);
    }

    private static long dayNumber(int y, int m, int d) {
        Calendar cal = Calendar.getInstance();
        cal.clear();
        cal.set(y, m - 1, d, 12, 0, 0);
        return Math.round(cal.getTimeInMillis() / 86400000.0);
    }

    /** Called once a day by the alarm. */
    static void check(Context c) {
        String s = Store.read(c);
        if (s == null) return;
        try {
            JSONObject st = new JSONObject(s);
            String lang = st.optString("lang", "en");
            JSONObject r = st.getJSONObject("settings").getJSONObject("remind");
            if (!r.optBoolean("on", true)) return;
            int d1 = Math.max(r.optInt("d1", 30), r.optInt("d2", 7));
            int d2 = Math.min(r.optInt("d1", 30), r.optInt("d2", 7));
            JSONArray list = st.optJSONArray("remindList");
            if (list == null) return;

            Calendar now = Calendar.getInstance();
            long today = dayNumber(now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1, now.get(Calendar.DAY_OF_MONTH));

            SharedPreferences prefs = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            Set<String> sent = new HashSet<>(prefs.getStringSet(KEY_SENT, new HashSet<String>()));
            Set<String> keep = new HashSet<>();
            List<String> lines = new ArrayList<>();
            int expired = 0;

            for (int i = 0; i < list.length(); i++) {
                JSONObject it = list.getJSONObject(i);
                String exp = it.optString("exp", "");
                String[] p = exp.split("-");
                if (p.length != 3) continue;
                long left;
                try {
                    left = dayNumber(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])) - today;
                } catch (NumberFormatException e) {
                    continue;
                }
                boolean task = "task".equals(it.optString("kind"));
                String stage;
                if (task) { if (left > 0) continue; stage = "x"; }
                else if (left < 0) stage = "x";
                else if (left <= d2) stage = "2";
                else if (left <= d1) stage = "1";
                else continue;
                String base = it.optString("id") + "|" + exp + "|";
                for (String k : new String[]{"1", "2", "x"}) if (sent.contains(base + k)) keep.add(base + k);
                String key = base + stage;
                keep.add(key);
                if (sent.contains(key)) continue;
                String name = it.optString("name");
                String when;
                if (task) when = nt(st, "check", t(lang, "check due", "verificare scadentă", "czas na kontrolę", "час перевірити", "seiceáil le déanamh"));
                else if (left < 0) { when = nt(st, "expired", t(lang, "expired", "expirat", "po terminie", "прострочено", "as dáta")); expired++; }
                else if (left == 0) when = nt(st, "today", t(lang, "expires today", "expiră azi", "traci ważność dziś", "спливає сьогодні", "ag dul as dáta inniu"));
                else when = nt(st, "inDays", t(lang, "expires in " + left + " days", "expiră în " + left + " zile", "za " + left + " dni", "через " + left + " дн.", "as dáta i gceann " + left + " lá"), left, "");
                lines.add(name + " — " + when);
            }
            prefs.edit().putStringSet(KEY_SENT, keep).apply();
            if (lines.isEmpty()) return;
            int n = lines.size();
            String title = n == 1
                    ? nt(st, "one", t(lang, "1 item needs attention", "1 articol necesită atenție", "Wymaga uwagi: 1", "Потребує уваги: 1", "Tá aird ag teastáil ó 1 mhír"))
                    : nt(st, "many", t(lang, n + " items need attention", n + " articole necesită atenție", "Wymaga uwagi: " + n, "Потребують уваги: " + n, "Tá aird ag teastáil ó " + n + " mhír"), n, "");
            if (expired > 0) title += nt(st, "expN", t(lang, " · " + expired + " expired", " · " + expired + " expirate", " · po terminie: " + expired, " · прострочено: " + expired, " · as dáta: " + expired), expired, "");
            post(c, lang, st, title, lines);
        } catch (Exception ignored) {
        }
    }
}
