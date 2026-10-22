# Sesli haber ve tek açılış ekranı

Haber detayındaki **Haberi dinle** düğmesi başlığı ve haber metnini seslendirir. Menü, ilgili haber listesi, reklam kutuları ve iframe içerikleri ses metnine alınmaz. Türkçe ses cihazın konuşma motorundan seçilir; ücretli bir ses servisi veya API anahtarı eklenmemiştir.

## Kullanım

- Oynat/duraklat, 0,75–2× hız seçimi ve önceki/sonraki bölüm.
- Dinleme bölümü kaydırıcısı: süre tahmini yerine metnin gerçek bölüm sırasını gösterir.
- Görüntülenen haber dinlenen haberle aynıysa okunan paragraf vurgulanır.
- Haber penceresinden çıkınca alt menünün üstünde küçük oynatıcı görünür. Başka bir haber açmak mevcut dinlemeyi kesmez; yeni haberde **Haberi dinle** seçilirse ses kaynağı değişir.
- Dinleme hızı cihazda saklanır. Yeniden yükleme veya işletim sistemi uygulamayı sonlandırdıktan sonra ses otomatik başlamaz.

## Android

`NewsSpeechPlugin.java` ve `SpeechPlaybackService.java` uygulama içi Capacitor köprüsüdür. Türkçe metin kısa bölümlere ayrılır; TextToSpeech bu bölümleri uygulamanın özel önbelleğinde geçici WAV dosyalarına üretir. MediaPlayer bunları oynatır; duraklatma aynı ses dosyasında konumu korur. Hız değişimi sesi yeniden üretmeden uygulanır.

MediaSession ve `mediaPlayback` ön plan servisi, uygulama arka plandayken ve ekran kilitliyken oynatma ile bildirim/kilit ekranı kontrollerini sağlar. Ses odağı kaybında veya kulaklık çıkarıldığında oynatma durur; otomatik tekrar başlamaz. Önbellekte üretilen dosyalar dinleme kapatıldığında temizlenir. Kullanıcının Android ayarlarından **Zorla durdur** işlemi ses servisini de sonlandırır.

## iOS

`NewsSpeechPlugin.swift`, AVSpeechSynthesizer ile Türkçe seslendirme yapar. `AVAudioSession` playback/spokenAudio oturumu, `UIBackgroundModes: audio` ve MPRemoteCommandCenter bağlantıları eklenmiştir. Kilit ekranından oynat/duraklat ve önceki/sonraki bölüm kullanılabilir. Telefon görüşmesi/ses kesintisi ve kulaklık çıkarılması dinlemeyi duraklatır. Hız değişiminde mevcut kısa bölüm yeniden başlatılır.

Swift kaynak dosyası Xcode hedefinin Sources bölümüne eklenmiştir; köprü SceneDelegate içindeki özel CAPBridgeViewController tarafından kaydedilir. Cihazdaki Türkçe sesin bulunması gerekir. iOS derlemesi ve gerçek cihaz testleri Windows'ta yapılmış değildir.

## Tarayıcı

Web Speech API kullanılır. Türkçe ses yoksa açıklayıcı uyarı gösterilir; başka dilde bir sesle okuma başlatılmaz. Tarayıcı arka plana geçince dinleme duraklatılır. Kilit ekranı ve arka plan oynatma için kurulu Android/iOS uygulamasını kullanın. Tarayıcıda ve iOS'ta hız değiştirmek mevcut kısa bölümün başına dönebilir.

## Splash düzeltmesi

Kurulu Capacitor uygulamasında işletim sisteminin yerel açılış ekranı korunur. HTML splash ilk çizimden önce gizlenir ve DOM hazır olduğunda kaldırılır; böylece arka arkaya iki farklı marka ekranı gösterilmez. Kurulu PWA'da da ek web splash atlanır. Normal tarayıcı sekmesinde tek web açılış ekranı gösterilir. Ağ isteği bitene kadar splash bekletilmez.

## Kontrol

```sh
npm run test:audio
npm run sync:ios
npm run check:ios
```

Otomatik testler metin seçimi, eski haberden gelen gecikmiş olaylar, hız ayarı, mini oynatıcı, Türkçe ses eksikliği, yerel olayların arayüze yansıması ve kurulu uygulamada web splash'in kaldırılmasını kontrol eder. Gerçek OS ses motorları testlerde taklit edilir; bu testler işitilebilir ses ve kilit ekranı davranışının cihaz testinin yerini tutmaz.

Cihazda doğrulayın: Türkçe ses yüklü/yüklü değil; çevrimdışı dinleme; oynat/duraklat ve hız; ekran kilidi; uygulamayı arka plana alma; bildirim/kilit ekranı komutları; gelen arama; kulaklığı çıkarma; art arda haber değiştirme; soğuk açılış. Çevrimdışı çalışma, cihazda çevrimdışı Türkçe sesin bulunmasına bağlıdır.

Resmi platform kaynakları: [Apple AVAudioSession](https://developer.apple.com/documentation/AVFAudio/AVAudioSession), [Android ses odağı](https://developer.android.com/media/optimize/audio-focus).
