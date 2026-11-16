# Göktürk Android 1.5.1 (14) — 11 Kasım 2026

## Yapılanlar
- Açık ve koyu temada sade yüzeyler, daha okunur metinler, tutarlı kartlar ve boşluklar. Manşet boyutu dengelendi; profil, arama, bildirim, kaydedilenler, dergi ve rehber stilleri ortaklaştırıldı.
- Ana kontrollerde 48 CSS piksel dokunma alanı; dar ekranda altı menü düğmesi 52 pikselden geniş. Geri düğmeleri 48 × 48. Yüksek kontrast, büyük yazı ve azaltılmış hareket tercihleri korundu.
- Profildeki duyuru anahtarı gerçek tercihi kaydeder. Eski analitik iznini yeni izin saymaz; mevcut ölçüm tercihine dokunmaz. Telefon bildirimi ayarı ayrı ve açık şekilde adlandırıldı.
- Form etiketleri alanlarına bağlandı; konum ve fotoğraf seçme alanları klavyeden erişilebilir hâle getirildi. Profilde uygulama simgesi kullanıldı.
- Resmî onay izlenimi verebilen Google Play standardı ifadeleri kaldırıldı. Yerel sıfırlama işleminin yalnızca cihaz verilerini temizlediği belirtildi.
- Başlangıçtaki sabit hava sıcaklığı, döviz ve flaş haber örnekleri kaldırıldı. Hava servisi gelmezse derece uydurulmaz; kur servisi gelmezse fiyat gösterilmez. 0°C geçerli bir ölçümdür.
- Nöbetçi eczanede sabit örnek liste kaldırıldı. Başarısız/boş yanıt önceki listeyi temizler. Verinin alınma zamanı gösterilir; 15 dakikadan eski kayıt görünmez. Resmî İstanbul Eczacı Odası bağlantısı bulunur. 24 saatten eski eczane bildirimleri gizlenir. Sunucu metinleri HTML olarak çalıştırılmaz.

## Doğrulama
- 61 farklı otomatik kontrol geçti: mobil köprü/içerik, okuma/ses, gizlilik/analitik, bildirim izinleri, gezinme, kelime oyunu, hatırlatmalar ve yeni servis hata akışları. Değişen alanlar sonrasında ilgili testler tekrar çalıştırıldı.
- Güncel yerel web paketinde 320 × 740 ve 393 × 852 telefon düzenleri, 852 × 393 yatay kullanım ve 768 × 1024 önizlemesi incelendi. Çok büyük yazı (1.3) ve yüksek kontrastta 393 piksel genişlikte yatay sayfa taşması görülmedi.
- Native düzen benzetiminde 24 piksel üst ve 48 piksel alt sistem alanı kullanıldı. 393 × 852 ekranda son menü düğmesinin alt sınırı 804, ekranın sistem alanı dışındaki alt sınırı da 804 oldu. Yatayda aynı 48 piksel boşluk korundu. Bu benzetim fiziksel cihaz testinin yerine geçmez.
- Haber akışı, dergi, yazarlar, rehber, arama, profil, bildirimler ve kaydedilenler açıldı; bildirimlerde eski eczane kaydı elendi. İhbar gönderilmedi, gerçek kullanıcı içeriği değiştirilmedi.
- APK ve AAB release derlemeleri başarılı; mevcut imza kimliği kullanıldı. APK imzası v1/v2, AAB JAR imzası doğrulandı. API 36 hedefleniyor; minimum API 23.
- APK için zipalign -P 16 kontrolü başarılı. arm64-v8a ve x86_64 libdatastore_shared_counter.so PT_LOAD hizalamaları 16384.
- Birleştirilmiş manifestte AD_ID, READ_MEDIA, geniş depolama, arka plan konum ve kesin alarm izinleri yok. Konum, bildirim ve sesli okumanın medya oynatma servisi mevcut.
- Kamuya açık /privacy ve /contact sayfaları HTTP 200 döndürdü.

## Play Console için kalanlar
Tema değişikliği mağaza onayı sağlamaz. Gerçek kuruluş/yayıncı bilgileri ile Console bilgileri eşleşmeli; Haber ve Dergi beyanı, Veri Güvenliği, reklam/sponsor durumu, hedef kitle ve içerik derecelendirmesi gerçek işleyişe göre tamamlanmalı. Konum, seçilen fotoğraflar, ihbar/geri bildirim metinleri, analitik uygulama kimliği ve bildirim sisteminin işleyişi beyanda dikkate alınmalı.

Sesli okumanın mediaPlayback foreground service beyanı ve kullanım videosu, Play App Signing ve mağaza görselleri kontrol edilmeli. Bu yeni APK ile fiziksel cihazda son bildirim, konum/fotoğraf reddi, arka plan oynatma ve ön lansman testleri yapılmalı; Firebase olay teslimatı bu görevde yeniden fiziksel cihazda doğrulanmadı. Önceki sürümlerde yapılan gerçek telefon testleri yeni paketin birebir testi sayılmaz.

## Dosyalar
- gokturk-1.5.1.apk — telefonda deneme paketi.
- gokturk-1.5.1.aab — Play Console yayın paketi.
GitHub'a gönderilmedi; Play Console'a yüklenmedi. Mevcut mobil API ve yönetim panelleri yayımlanmadı/değiştirilmedi. Paylaşılan web kaynakları yenilendi; yeni iOS derlemesi üretilmedi.

## Kontrol edilen resmî kaynaklar
- Hedef API: https://support.google.com/googleplay/android-developer/answer/11926878
- Kullanıcı verileri: https://support.google.com/googleplay/android-developer/answer/10144311
- Haber/dergi beyanı: https://support.google.com/googleplay/android-developer/answer/16189314
- Sistem çubukları: https://developer.android.com/develop/ui/views/layout/edge-to-edge
- Dokunma alanları: https://support.google.com/accessibility/android/answer/7101858
- 16 KB: https://developer.android.com/guide/practices/page-sizes
- Resmî eczane listesi: https://www.istanbuleczaciodasi.org.tr/nobetci-eczane/
