package com.gokturkdergisi.app;

import android.os.Bundle;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.analytics.FirebaseAnalytics;
import com.google.firebase.FirebaseApp;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;
import java.util.HashSet;
import java.util.Arrays;

@CapacitorPlugin(name = "NewsAnalytics")
public class NewsAnalyticsPlugin extends Plugin {
    private FirebaseAnalytics analytics;
    private boolean allowed = false;
    private static final Set<String> SCREENS = new HashSet<>(Arrays.asList("home", "magazine", "authors", "guide", "report", "profile", "search", "notifications", "saved"));
    @Override public void load() {
        if (!FirebaseApp.getApps(getContext()).isEmpty()) analytics = FirebaseAnalytics.getInstance(getContext());
    }
    @PluginMethod public void setEnabled(PluginCall call) {
        if (analytics == null) { call.reject("Firebase bağlantısı yapılandırılmamış."); return; }
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        if (!enabled) analytics.setAnalyticsCollectionEnabled(false);
        Map<FirebaseAnalytics.ConsentType, FirebaseAnalytics.ConsentStatus> consent = new EnumMap<>(FirebaseAnalytics.ConsentType.class);
        consent.put(FirebaseAnalytics.ConsentType.ANALYTICS_STORAGE, enabled ? FirebaseAnalytics.ConsentStatus.GRANTED : FirebaseAnalytics.ConsentStatus.DENIED);
        consent.put(FirebaseAnalytics.ConsentType.AD_STORAGE, FirebaseAnalytics.ConsentStatus.DENIED);
        consent.put(FirebaseAnalytics.ConsentType.AD_USER_DATA, FirebaseAnalytics.ConsentStatus.DENIED);
        consent.put(FirebaseAnalytics.ConsentType.AD_PERSONALIZATION, FirebaseAnalytics.ConsentStatus.DENIED);
        analytics.setConsent(consent);
        allowed = enabled;
        if (enabled) analytics.setAnalyticsCollectionEnabled(true);
        else analytics.resetAnalyticsData();
        JSObject result = new JSObject(); result.put("enabled", allowed); call.resolve(result);
    }
    @PluginMethod public void screen(PluginCall call) {
        String name = call.getString("name", "");
        if (!SCREENS.contains(name)) { call.reject("Geçersiz ekran."); return; }
        if (allowed) {
            Bundle params = new Bundle();
            params.putString(FirebaseAnalytics.Param.SCREEN_NAME, name);
            params.putString(FirebaseAnalytics.Param.SCREEN_CLASS, "NewsScreen");
            analytics.logEvent(FirebaseAnalytics.Event.SCREEN_VIEW, params);
        }
        call.resolve();
    }
    @PluginMethod public void article(PluginCall call) {
        String id = call.getString("id", "");
        if (!id.matches("[0-9]{1,16}")) { call.reject("Geçersiz haber numarası."); return; }
        if (allowed) {
            Bundle params = new Bundle();
            params.putString(FirebaseAnalytics.Param.CONTENT_TYPE, "news");
            params.putString(FirebaseAnalytics.Param.ITEM_ID, id);
            analytics.logEvent(FirebaseAnalytics.Event.SELECT_CONTENT, params);
        }
        call.resolve();
    }
}
