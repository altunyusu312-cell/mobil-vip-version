# Google Play uygunluk incelemesi — 28 Ekim 2026

## Sonuç
Android 1.4.0 (versionCode 11) için kod düzeltmeleri ve imzalı yayın paketi hazırlanmıştır. Uygulama Play Console'a yüklenebilir bir AAB üretmektedir. Ancak Console beyanları, kuruluş bilgileri, gerçek cihaz doğrulaması ve Google incelemesi tamamlanmadığından koşulsuz “yayına hazır / kabul edilir” sonucu verilmez. App Store bu incelemenin kapsamı değildir.

## Tamamlanan kontroller ve değişiklikler
| Konu | Sonuç |
| --- | --- |
| Hedef SDK | Android 16 / API 36 |
| Yayın paketi | gokturk-1.4.0.aab; JAR imzası doğrulandı |
| Cihaz paketi | gokturk-1.4.0.apk; APK imzası doğrulandı |
| 16 KB | APK zipalign -P 16 kontrolü başarılı; arm64-v8a/x86_64 libdatastore_shared_counter.so PT_LOAD hizalamaları 16384 |
| İzinler | Son APK'da AD_ID/AdServices, ACCESS_BACKGROUND_LOCATION, READ_MEDIA veya READ_EXTERNAL_STORAGE yok |
| Konum/fotoğraf | Kullanıcı isteğiyle konum; seçilen fotoğraflar; arka plan konum izni yok |
| Sistem çubukları | Önceki 1.2.3 ekran uyumu düzeltmeleri korunuyor |
| Analitik | Android Google Analytics for Firebase eklendi; SDK 23.0.0, reklam ölçümü kapalı |
| İzin akışı | Varsayılan kapalı; eski 1.0 izni Google Analytics'i açmaz; yeni 2.0 seçiminde açık tercih gerekir |
| İzni geri alma | Yeni uygulama olayları durur; native toplama kapatılır; cihazdaki Analytics verileri sıfırlanır |
| Veri kapsamı | Yalnızca izin verilen ekran isimleri ve sayısal haber kimlikleri özel olaylara eklenir; mesaj, arama metni, fotoğraf, hassas GPS veya kullanıcı e-postası eklenmez |
| Kamuya açık belgeler | Gizlilik ve yayıncı/iletişim sayfaları mevcut API sitesinde yayımlandı ve doğrulandı |
| İçerik ve beyanlar | Yanıltıcı kesin yaş derecesi/çevrimdışı vaatleri kaldırıldı; Veri Güvenliği taslağı güncellendi |
| İmzalama bilgileri | Mağaza metnindeki açık parola kaldırıldı; mevcut imzalama anahtarı değiştirilmedi |
| Testler | Analitik, gizlilik, bildirim izinleri, sesli okuma, içerik yönetimi, katalog, başvuru ve gönderim: 46 test geçti |

Firebase Console'da mevcut bağlantı görüldü:
- Proje: gokturk-dergisi
- Google Analytics mülkü: gokturk-dergisi, 560519371
- Android veri akışı: Gokturk Android, 16189113620
Yeni Android paketin ilk gerçek olayının Analytics Realtime/DebugView'da alındığı henüz doğrulanmamıştır.

## Play Console'a girilecek canlı adresler
- Gizlilik: https://gokturk-mobil-api.blithemole256.chatgpt.site/privacy
- Yayıncı ve iletişim / veri silme başvurusu: https://gokturk-mobil-api.blithemole256.chatgpt.site/contact

Mobil API sürümü 7 ve panel sürümü 9 yayımlanmıştır. Yeni özelliklerin kullanım ve sınırları PRO-OZELLIKLER.md içindedir. Sunucu ortamındaki mevcut gizli ayarlar ve erişim modeli korunmuştur. Bu görevde GitHub'a yeni gönderim yapılmamıştır.

## Yayından önce kalan işler
1. Kuruluş hesabının gerçek tüzel kişi, D-U-N-S/kimlik ve iletişim doğrulaması; mağaza yayıncısı ile gizlilik/iletişim bilgisinin eşleşmesi. Belgelerdeki mevcut şirket bilgileri uygulama kaynağından alınmıştır; ticaret sicili doğrulaması yapılmamıştır.
2. Haber ve dergi beyanı, Veri Güvenliği, reklam/sponsorlu içerik durumu, hedef kitle ve IARC anketinin gerçek yayın akışına göre tamamlanması. Form taslağı PLAY_STORE_METINLERI.md içindedir; kesin cevap veya yaş derecesi garanti edilmez.
3. Sesli haber okuma için medya oynatma foreground service beyanı ve gerçek cihazdan kullanıcının başlatma/durdurma akışını gösteren video.
4. Güncel Android uygulamasından mağaza ekran görüntüleri ve ilk yayın durumuna uygun Play App Signing ayarları.
5. Gerçek cihaz/Play ön lansman testi: soğuk açılış, bağlantı kesintisi, konum reddi, fotoğraf seçme, büyük yazı, sistem çubukları, sesli okuma ve uygulama arka plandayken davranış.
6. Yeni paketle analitik izni verme/geri alma ve Google Analytics Realtime/DebugView kontrolü. Yerel testler gerçek Firebase olay teslimatını doğrulamaz.
7. Önceki telefon bildirimi sorununun çözüldüğünü kullanıcı doğruladı. Yeni sürümün kategori seçimi ve arka plan teslimatı fiziksel cihazda kontrol edilmelidir.
8. Yayıncı tarafında başvuruları silme/yanıtlama süreçleri ve Google Analytics saklama ayarları gerçek operasyonla teyit edilmelidir. Gizlilik politikası yalnızca metin değil, fiili uygulamayı da gerektirir.

## Resmî kaynaklar
- API 36: https://support.google.com/googleplay/android-developer/answer/11926878
- Gizlilik ve kullanıcı verileri: https://support.google.com/googleplay/android-developer/answer/18258653
- Haber/dergi beyanı: https://support.google.com/googleplay/android-developer/answer/16189314
- Analytics izin kontrolü: https://firebase.google.com/docs/analytics/android/configure-data-collection
- Consent mode: https://developers.google.com/tag-platform/security/guides/app-consent
- 16 KB uyumu: https://developer.android.com/guide/practices/page-sizes


## 1.4.0 doğrulama notu
Önceki sürümün gerçek telefon testlerini kullanıcı tamamladı. Yeni yerel etkinlik hatırlatmalarının gerçek telefonda teslimatı ayrıca kontrol edilmelidir. 3.0 analitik izni, anketler ve yeni veri akışı için YENI-OZELLIKLER-1.4.0.md ile güncel gizlilik metni esas alınmalıdır. Mevcut uygulama izinleri geniş medya erişimi veya kesin alarm yetkisi eklemez.
