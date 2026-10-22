package com.gokturkdergisi.app;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.media.*;
import android.media.session.*;
import android.os.*;
import android.speech.tts.*;
import com.getcapacitor.JSObject;
import java.io.File;
import java.util.*;

/** Synthesizes short chunks into the private cache, then plays them as native media. */
public class SpeechPlaybackService extends Service {
    interface StateListener { void onState(JSObject state); }
    static volatile StateListener listener;
    static SpeechPlaybackService instance;
    private static final int NOTIFICATION = 214;
    private static final String CHANNEL = "gokturk_spoken_news";
    private final Handler main = new Handler(Looper.getMainLooper());
    private ArrayList<String> chunks = new ArrayList<>();
    private final Map<Integer,File> files = new HashMap<>();
    private final Set<Integer> pending = new HashSet<>();
    private TextToSpeech tts;
    private MediaPlayer player;
    private MediaSession session;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private PowerManager.WakeLock wakeLock;
    private boolean engineReady = false, wantsPlayback = false, hasFocus = false;
    private int index = 0, generation = 0;
    private float rate = 1f;
    private String title = "Göktürk Dergisi", state = "idle", error = "";
    private final AudioManager.OnAudioFocusChangeListener focusListener = change -> main.post(() -> {
        if (change < 0) pause();
    });
    private final BroadcastReceiver noisy = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) { pause(); }
    };
    Handler getMainExecutorCompat() { return main; }
    static JSObject snapshot() {
        JSObject data = new JSObject();
        SpeechPlaybackService service = instance;
        data.put("state", service == null ? "idle" : service.state);
        data.put("index", service == null ? 0 : service.index);
        data.put("error", service == null ? "" : service.error);
        return data;
    }
    @Override public void onCreate() {
        super.onCreate(); instance = this;
        File[] stale = getCacheDir().listFiles((directory,name) -> name.startsWith("gokturk-voice-"));
        if (stale != null) for (File file : stale) file.delete();
        wakeLock = ((PowerManager)getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"Gokturk:spoken-news");
        audio = (AudioManager)getSystemService(AUDIO_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(
                new NotificationChannel(CHANNEL, "Sesli haberler", NotificationManager.IMPORTANCE_LOW));
        }
        session = new MediaSession(this,"Göktürk Sesli Haber");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { resume(); }
            @Override public void onPause() { pause(); }
            @Override public void onStop() { finish(); }
            @Override public void onSkipToNext() { seek(index+1); }
            @Override public void onSkipToPrevious() { seek(index-1); }
            @Override public void onSeekTo(long position) { if (player != null) player.seekTo((int)position); }
        },main);
        IntentFilter filter = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(noisy,filter);
        tts = new TextToSpeech(this, result -> main.post(() -> {
            if (result != TextToSpeech.SUCCESS) { fail("Cihazın konuşma motoru başlatılamadı."); return; }
            int language = tts.setLanguage(Locale.forLanguageTag("tr-TR"));
            if (language == TextToSpeech.LANG_MISSING_DATA || language == TextToSpeech.LANG_NOT_SUPPORTED) {
                fail("Cihazın konuşma ayarlarından Türkçe ses yükleyin."); return;
            }
            Set<Voice> voices = tts.getVoices();
            if (voices != null) for (Voice voice : voices) {
                if (voice.getLocale().getLanguage().equals("tr") && !voice.isNetworkConnectionRequired()) { tts.setVoice(voice); break; }
            }
            tts.setSpeechRate(1f);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { main.post(() -> synthesized(id)); }
                @Override public void onError(String id) { main.post(() -> { if (id.startsWith(generation+":")) fail("Türkçe ses üretilemedi. Cihazın konuşma ayarlarını kontrol edin."); }); }
            });
            engineReady = true;
            prepareAhead();
        }));
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId) {
        if (intent == null) { finish(); return START_NOT_STICKY; }
        if ("play".equals(intent.getAction())) {
            reset();
            ArrayList<String> incoming = intent.getStringArrayListExtra("chunks");
            if (incoming == null || incoming.isEmpty()) { finish(); return START_NOT_STICKY; }
            chunks = incoming; title = intent.getStringExtra("title");
            rate = Math.max(.75f,Math.min(2f,intent.getFloatExtra("rate",1f)));
            index = Math.max(0,Math.min(chunks.size()-1,intent.getIntExtra("index",0)));
            wantsPlayback = true; state = "loading";
            holdWakeLock();
            session.setActive(true);
            startMediaForeground();
            if (!requestFocus()) { fail("Başka bir ses oturumu etkin. Dinlemeyi tekrar başlatın."); return START_NOT_STICKY; }
            emit(); prepareAhead();
        } else command(intent.getAction(),0,rate);
        return START_NOT_STICKY;
    }
    void command(String command,int target,float speed) {
        if (command == null) return;
        switch(command) {
            case "pause": pause(); break;
            case "resume": resume(); break;
            case "stop": finish(); break;
            case "seek": seek(target); break;
            case "next": seek(index+1); break;
            case "previous": seek(index-1); break;
            case "rate":
                rate = Math.max(.75f,Math.min(2f,speed));
                if (player != null && state.equals("playing")) applyRate();
                emit(); break;
        }
    }
    private boolean requestFocus() {
        if (hasFocus) return true;
        int result;
        if (Build.VERSION.SDK_INT >= 26) {
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setOnAudioFocusChangeListener(focusListener,main).setWillPauseWhenDucked(true).build();
            result = audio.requestAudioFocus(focus);
        } else result = audio.requestAudioFocus(focusListener,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN);
        hasFocus = result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        return hasFocus;
    }
    private void abandonFocus() {
        if (Build.VERSION.SDK_INT >= 26 && focus != null) audio.abandonAudioFocusRequest(focus);
        else audio.abandonAudioFocus(focusListener);
        hasFocus = false;
    }
    private void prepareAhead() {
        if (!engineReady || chunks.isEmpty()) return;
        for (int i=index; i<Math.min(chunks.size(),index+3); i++) {
            if (files.containsKey(i) || pending.contains(i)) continue;
            File file = new File(getCacheDir(),"gokturk-voice-"+generation+"-"+i+".wav");
            files.put(i,file); pending.add(i);
            int result = tts.synthesizeToFile(chunks.get(i),new Bundle(),file,generation+":"+i);
            if (result == TextToSpeech.ERROR) { fail("Ses dosyası üretilemedi."); return; }
        }
        playReady();
    }
    private void synthesized(String id) {
        String[] parts=id.split(":");
        if (parts.length != 2 || !parts[0].equals(String.valueOf(generation))) return;
        int part=Integer.parseInt(parts[1]); pending.remove(part);
        playReady();
    }
    private void playReady() {
        if (!wantsPlayback || player != null || pending.contains(index)) return;
        File file=files.get(index);
        if (file == null || !file.exists()) return;
        final int token=generation;
        try {
            MediaPlayer next = new MediaPlayer(); player=next;
            next.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            next.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            next.setDataSource(file.getAbsolutePath());
            next.setOnPreparedListener(mp -> {
                if (token != generation || player != mp) return;
                if (wantsPlayback) { mp.start(); applyRate(); state="playing"; }
                else state="paused";
                updateMetadata(); emit();
            });
            next.setOnCompletionListener(mp -> {
                if (token != generation || player != mp) return;
                releasePlayer();
                if (index+1 < chunks.size()) { index++; state=wantsPlayback?"loading":"paused"; emit(); prepareAhead(); }
                else { wantsPlayback=false; state="ended"; abandonFocus(); releaseWakeLock(); emit(); stopForeground(false); }
            });
            next.setOnErrorListener((mp,what,extra) -> { if (token==generation && player==mp) fail("Ses dosyası oynatılamadı."); return true; });
            next.prepareAsync();
        } catch(Exception e) { fail("Ses oynatıcısı başlatılamadı."); }
    }
    private void applyRate() { try { player.setPlaybackParams(new PlaybackParams().setSpeed(rate).setPitch(1f)); } catch(Exception ignored) {} }
    private void updateMetadata() {
        long duration=0;
        try { if (player != null) duration=player.getDuration(); } catch(Exception ignored) {}
        session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE,title)
            .putString(MediaMetadata.METADATA_KEY_ARTIST,"Göktürk Dergisi · Bölüm "+(index+1)+" / "+chunks.size())
            .putLong(MediaMetadata.METADATA_KEY_DURATION,duration).build());
    }
    private void pause() {
        wantsPlayback=false;
        try { if (player != null && player.isPlaying()) player.pause(); } catch(Exception ignored) {}
        state="paused"; abandonFocus(); emit();
        releaseWakeLock();
        stopForeground(false);
    }
    private void resume() {
        if (chunks.isEmpty()) return;
        startMediaForeground();
        if (!requestFocus()) { fail("Ses başka bir uygulama tarafından kullanılıyor."); return; }
        error=""; wantsPlayback=true;
        holdWakeLock();
        if (state.equals("ended")) { index=0; releasePlayer(); }
        if (player != null && state.equals("paused")) {
            try { player.start(); applyRate(); state="playing"; emit(); } catch(Exception e) { releasePlayer(); prepareAhead(); }
        } else { state="loading"; emit(); prepareAhead(); }
    }
    private void seek(int target) {
        if (chunks.isEmpty()) return;
        index=Math.max(0,Math.min(chunks.size()-1,target)); releasePlayer(); state="loading";
        resume();
    }
    private void emit() {
        int code=state.equals("playing") ? PlaybackState.STATE_PLAYING : state.equals("loading") ? PlaybackState.STATE_BUFFERING : state.equals("ended") ? PlaybackState.STATE_STOPPED : PlaybackState.STATE_PAUSED;
        long position=0;
        try { if (player != null) position=player.getCurrentPosition(); } catch(Exception ignored) {}
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO).setState(code,position,rate).build());
        updateMetadata();
        ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).notify(NOTIFICATION,notification());
        StateListener callback=listener;
        if (callback != null) callback.onState(snapshot());
    }
    private PendingIntent action(String action,int request) {
        Intent intent=new Intent(this,SpeechPlaybackService.class).setAction(action);
        return PendingIntent.getService(this,request,intent,PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    private Notification notification() {
        boolean playing=state.equals("playing") || state.equals("loading");
        Notification.Builder builder=Build.VERSION.SDK_INT>=26 ? new Notification.Builder(this,CHANNEL) : new Notification.Builder(this);
        PendingIntent open=PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return builder.setSmallIcon(R.drawable.ic_stat_audio).setContentTitle(title).setContentText(error.isEmpty() ? "Göktürk Dergisi · "+(index+1)+" / "+chunks.size() : error)
            .setContentIntent(open).setVisibility(Notification.VISIBILITY_PUBLIC).setOnlyAlertOnce(true).setOngoing(playing)
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_previous,"Önceki",action("previous",1)).build())
            .addAction(new Notification.Action.Builder(playing?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,playing?"Duraklat":"Devam et",action(playing?"pause":"resume",2)).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_next,"Sonraki",action("next",3)).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel,"Kapat",action("stop",4)).build())
            .setDeleteIntent(action("stop",4)).setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2)).build();
    }
    private void startMediaForeground() {
        if (Build.VERSION.SDK_INT>=29) startForeground(NOTIFICATION,notification(),ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(NOTIFICATION,notification());
    }
    private void holdWakeLock() { if(!wakeLock.isHeld()) wakeLock.acquire(2*60*60*1000L); }
    private void releaseWakeLock() { if(wakeLock.isHeld()) wakeLock.release(); }
    private void fail(String message) { wantsPlayback=false; state="error"; error=message; releasePlayer(); abandonFocus(); releaseWakeLock(); emit(); stopForeground(true); stopSelf(); }
    private void releasePlayer() { MediaPlayer previous=player; player=null; if(previous!=null) previous.release(); }
    private void reset() {
        generation++; wantsPlayback=false; releasePlayer();
        if (tts != null) tts.stop();
        for(File file:files.values()) file.delete();
        files.clear(); pending.clear(); chunks.clear(); error="";
    }
    private void finish() {
        reset(); releaseWakeLock(); state="idle";
        StateListener callback=listener; if(callback!=null) callback.onState(snapshot());
        stopForeground(true); stopSelf();
    }
    @Override public void onDestroy() {
        reset(); abandonFocus(); releaseWakeLock();
        if(tts!=null) tts.shutdown();
        if(session!=null) { session.setActive(false); session.release(); }
        unregisterReceiver(noisy); instance=null; super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent) { return null; }
}
