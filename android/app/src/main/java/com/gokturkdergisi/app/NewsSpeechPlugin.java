package com.gokturkdergisi.app;

import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import java.util.ArrayList;

@CapacitorPlugin(name = "NewsSpeech")
public class NewsSpeechPlugin extends Plugin {
    private final SpeechPlaybackService.StateListener listener = data -> notifyListeners("state", data);

    @Override public void load() { SpeechPlaybackService.listener = listener; }
    @Override protected void handleOnDestroy() {
        if (SpeechPlaybackService.listener == listener) SpeechPlaybackService.listener = null;
    }
    @PluginMethod public void play(PluginCall call) {
        JSONArray input = call.getArray("chunks");
        if (input == null || input.length() == 0) { call.reject("Okunacak metin bulunamadı."); return; }
        ArrayList<String> chunks = new ArrayList<>();
        int total = 0;
        for (int i = 0; i < input.length(); i++) {
            String text = input.optString(i, "").trim();
            total += text.length();
            if (text.isEmpty() || text.length() > 4000 || total > 80000) { call.reject("Haber metni geçersiz veya çok uzun."); return; }
            chunks.add(text);
        }
        Intent intent = command("play").putStringArrayListExtra("chunks", chunks)
            .putExtra("title", call.getString("title", "Göktürk Dergisi"))
            .putExtra("rate", call.getDouble("rate", 1.0).floatValue())
            .putExtra("index", call.getInt("index", 0));
        try {
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(intent);
            else getContext().startService(intent);
            call.resolve();
        } catch (Exception error) { call.reject("Ses servisi başlatılamadı.", error); }
    }
    private Intent command(String action) { return new Intent(getContext(), SpeechPlaybackService.class).setAction(action); }
    private void send(PluginCall call, String action) {
        SpeechPlaybackService service = SpeechPlaybackService.instance;
        if (service == null) { call.resolve(); return; }
        service.getMainExecutorCompat().post(() -> {
            try { service.command(action, call.getInt("index", 0), call.getDouble("rate", 1.0).floatValue()); call.resolve(); }
            catch (Exception error) { call.reject("Ses komutu uygulanamadı.", error); }
        });
    }
    @PluginMethod public void pause(PluginCall call) { send(call, "pause"); }
    @PluginMethod public void resume(PluginCall call) { send(call, "resume"); }
    @PluginMethod public void stop(PluginCall call) { send(call, "stop"); }
    @PluginMethod public void seek(PluginCall call) { send(call, "seek"); }
    @PluginMethod public void setRate(PluginCall call) { send(call, "rate"); }
    @PluginMethod public void status(PluginCall call) { call.resolve(SpeechPlaybackService.snapshot()); }
}
