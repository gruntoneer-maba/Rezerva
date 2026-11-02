package ie.plan180.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Receives the daily alarm, and re-arms it after a reboot or app update. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String ACTION_CHECK = "ie.plan180.app.CHECK_EXPIRY";

    @Override
    public void onReceive(Context context, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (ACTION_CHECK.equals(a)) {
            Reminders.check(context);
        } else {
            Reminders.scheduleFromState(context);
        }
    }
}
