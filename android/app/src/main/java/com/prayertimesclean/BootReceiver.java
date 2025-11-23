package com.prayertimesclean;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

/**
 * BootReceiver - Listens for device boot to reschedule notifications
 * This ensures prayer notifications are rescheduled after device reboot
 */
public class BootReceiver extends BroadcastReceiver {
    private static final String TAG = "BootReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            Log.d(TAG, "Device booted - rescheduling prayer notifications");
            
            // Launch the app in background to reschedule notifications
            // This will trigger the React Native app which will call usePrayerNotifications hook
            try {
                Intent launchIntent = new Intent(context, MainActivity.class);
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                launchIntent.putExtra("rescheduleNotifications", true);
                context.startActivity(launchIntent);
            } catch (Exception e) {
                Log.e(TAG, "Error launching app after boot", e);
            }
        }
    }
}
