package com.gokturkdergisi.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NewsNotificationSettings")
public class NewsNotificationSettingsPlugin extends Plugin {
    static final String CHANNEL = "gokturk_news";
    // Create locally before permission/token requests, including when offline.
    static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, "Göktürk Haberleri", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Yayın ekibinden haber ve duyurular");
            context.getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
    }
    @PluginMethod public void status(PluginCall call) {
        ensureChannel(getContext());
        boolean channelEnabled = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = getContext().getSystemService(NotificationManager.class).getNotificationChannel(CHANNEL);
            channelEnabled = channel != null && channel.getImportance() != NotificationManager.IMPORTANCE_NONE;
        }
        JSObject result = new JSObject();
        result.put("enabled", NotificationManagerCompat.from(getContext()).areNotificationsEnabled() && channelEnabled);
        result.put("channelEnabled", channelEnabled);
        call.resolve(result);
    }
    @PluginMethod public void openSettings(PluginCall call) {
        try {
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            } else {
                intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    android.net.Uri.parse("package:" + getContext().getPackageName()));
            }
            getActivity().startActivity(intent);
            call.resolve();
        } catch (Exception error) { call.reject("Telefonun bildirim ayarları açılamadı.", error); }
    }
}
