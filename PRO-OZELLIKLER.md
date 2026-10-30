# Göktürk 1.3.0 — kullanım ve teslim notları

28 Ekim 2026 · Android versionCode 10

## Uygulama

- **Bölge:** Ana sayfadaki bölge seçimi veya Profil → Size özel. Göktürk, Kemerburgaz ve Eyüpsultan haberleri tercihe göre önce sıralanır; diğer bölgelerin haberleri gizlenmez. Tercih cihazda saklanır.
- **Bildirim kategorileri:** Profil → Size özel. Son dakika, etkinlik, yeni dergi ve nöbetçi eczane seçilebilir. En az bir kategori seçilir; tüm telefon bildirimleri Profil'deki ana düğmeden kapatılır. Eski sürümlerin genel aboneliği çalışmaya devam eder.
- **Etkinlik takvimi:** Profil → Etkinlik takvimi. Tarih, bölge ve yaklaşan/geçmiş etkinlik filtreleri bulunur. Takvime ekle sistem düzenleyicisini açar; kaydı kullanıcı tamamlar. Web ve eski iOS sürümlerinde takvim dosyası kullanılır. Mevcut takvim kayıtları okunmaz.
- **Başvurularım:** Yeni öneri, şikayet ve haber ihbarlarının durumu ile editör yanıtı izlenir. Takip kodu özel erişim anahtarıdır, paylaşılmamalıdır. Eski başvurulara geriye dönük güvensiz kimlik erişimi verilmez. Cihaz değişiminde saklanan takip kodu kullanılabilir; uygulama verilerinin silinmesi yerel kodları kaldırır.
- **Çevrimdışı haber:** Kaydetme sırasında tam haber metni ve resimler indirilir. Okuma listesinde indirme durumu gösterilir. Resim indirilemezse kısmi indirme olarak işaretlenir. Toplam sınır 100 MB, haber başına 20 MB; kapak ve en fazla 20 içerik görseli. Video ve dış bağlantılar çevrimdışı kapsamına girmez. Önceden kaydedilen haberler için indirme düğmesi kullanılır.
- **Dergi okuyucu:** PDF veya sayfa görselleri eklenmiş sayılar uygulama içinde açılır. Sayfa geçişi, yakınlaştırma, sığdırma ve kaldığı sayfayı hatırlama vardır. PDF içeren eski haberlerde bağlantı otomatik bulunabilir; kaynak yoksa yazı okuma seçeneği sunulur. Tüm eski dergiler otomatik PDF'ye dönüştürülmez.
- **Okunabilirlik:** Profil → Size özel üzerinden üç yazı boyutu ve yüksek kontrast. Bu seçimler cihazda kalır.

## Yönetim paneli

Canlı adres: https://gokturk-yonetim.blithemole256.chatgpt.site

- İçeriklerde bölge alanını doğru seçin; eski kayıtlarda başlıktan bölge tahmini yalnızca destek amaçlıdır.
- Etkinliklerde başlangıç ve isteğe bağlı bitiş zamanı kullanın. Tarihi olmayan etkinliğin takvime ekleme düğmesi çıkmaz. Saatler Türkiye saatidir.
- Bildirimlerde kategori seçin; mobilde yalnızca o kategoriye abone cihazlar yeni sürümde hedeflenir. Genel eski aboneler için uyumluluk korunur. Test amacıyla gerçek kullanıcılara toplu bildirim gönderilmedi.
- E-dergide PDF yükleyin (en fazla 20 MB) veya HTTPS PDF bağlantısı/sayfa görselleri girin. Panel dosyası ancak ilişkili dergi yayımlandığında herkese açılır. Taslak ve arşiv kaydı dosyayı kamuya açmaz.
- Başvurularda **kullanıcıya yanıt** alanı başvuru sahibine gösterilir. **Editör notu** özeldir; mobil takip yanıtına eklenmez. Takipte yalnızca gizli kod sahibi kendi kaydını görebilir.

## Doğrulama ve sınırlar

- 36 otomatik test geçti: içerik yönetimi, gizli takip, dosya erişimi, alan doğrulaması, çevrimdışı metin ve resim, kategori gönderimi, izinler, analitik, sesli okuma ve mevcut akışlar.
- Mobil tarayıcı önizlemesinde 360 piksel genişlik, büyük yazı/yüksek kontrast ve iki sayfalık deneme PDF'sinde sayfa geçişi, yakınlaştırma, sığdırma ve yeniden açınca sayfa hatırlama kontrol edildi.
- Android yayın APK/AAB üretildi; imzalar doğrulandı. APK içindeki web varlıklarının son kaynakla eşleşmesi kontrol edildi.
- iOS varlık ve proje kontrolleri geçti; Windows'ta Xcode derlemesi ve gerçek iPhone testi yapılamadı. Yeni takvim düzenleyicisi gerçek cihazda doğrulanmalıdır.
- Bu sürümün fiziksel cihazda çevrimdışı indirme, kategori aboneliği ve takvim kaydı son kullanıcı kontrolü henüz yapılmadı. Önceki telefon bildirimi sorununun çözüldüğünü kullanıcı doğruladı.
- Google Analytics'te yeni cihaz olayının Realtime/DebugView teslimatı ayrıca gerçek cihazdan kontrol edilmelidir.
- Mağaza hesap/beyan ve inceleme işleri MAGAZA-HAZIRLIK.md içinde yer alır; bu çalışma mağazaya yayın yapmadı.
- Canlı panel sürümü 7, mobil API sürümü 5. Mevcut erişim modeli ve gizli sunucu ayarları korundu. GitHub'a gönderilmedi.

## Dosyalar

- Telefona kurulum: `gokturk-1.3.0.apk`
- Play Console paketi: `gokturk-1.3.0.aab`
- APK SHA-256: `B8967CBA260F2A0F4327340AE74A6F13BC32A74EB569062485A4A4D7C710BCA9`
- AAB SHA-256: `0558BF6C15FA7D7EE0E51C8CE351D20AD816DE20BA2A44194B2A8124198CC499`
