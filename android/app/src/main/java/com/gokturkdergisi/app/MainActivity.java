package com.gokturkdergisi.app;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;
import android.os.SystemClock;
import android.content.res.Configuration;
import android.graphics.Color;
import androidx.core.splashscreen.SplashScreen;
import androidx.activity.EdgeToEdge;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        final long started = SystemClock.uptimeMillis();
        registerPlugin(NewsSpeechPlugin.class);
        registerPlugin(NewsNotificationSettingsPlugin.class);
        registerPlugin(NewsAnalyticsPlugin.class);
        registerPlugin(NewsCalendarPlugin.class);
        super.onCreate(state);
        EdgeToEdge.enable(this);
        NewsNotificationSettingsPlugin.ensureChannel(this);
        boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        if (getBridge() != null) getBridge().getWebView().setBackgroundColor(Color.parseColor(dark ? "#141917" : "#F7F7F4"));
        // Wait only for the local page's first load, with a bounded fallback.
        splash.setKeepOnScreenCondition(() -> SystemClock.uptimeMillis() - started < 1500
            && getBridge() != null && getBridge().getWebView().getProgress() < 100);
        splash.setOnExitAnimationListener(provider -> {
            if (android.os.Build.VERSION.SDK_INT < 26 || android.animation.ValueAnimator.areAnimatorsEnabled()) {
                provider.getView().animate().alpha(0f).setDuration(180).withEndAction(provider::remove).start();
            } else provider.remove();
        });
    }
}
