# Göktürk 1.4.0 — yeni özellikler

29 Ekim 2026 · Android versionCode 11

## Uygulamada nerede?

Ana sayfaya **Bugün Göktürk’te** kartı eklendi. Günlük özet, takipler, yerel duyurular ve anketlere buradan ulaşılır. Profilde **Keşfet ve takip et** bölümünde aynı sayfalar ile **Etkinlik hatırlatmalarım** bulunur.

1. **Yazar ve konu takibi:** En fazla beş yazar ve beş konu seçilebilir. Seçimler bu cihazda kalır. Takip sayfasında seçilen kaynakların ilk sayfadaki son içerikleri getirilir. Yazar profilinden de takip açılıp kapatılabilir. Bu özellik ayrı yazar/konu telefon bildirimi göndermez; mevcut dört telefon bildirimi kategorisi korunur.
2. **Günlük özet:** Panel → Bugün Göktürk’te. Başlık, açıklama, gün ve isteğe bağlı en fazla 10 haber numarası girilir. Yalnızca Türkiye saatine göre bugüne ait yayımlanmış ve seçilen bölgeye uygun özetler gösterilir. İçerik editör tarafından hazırlanır; otomatik haber özeti üretilmez. Kayıt yoksa uygulama bunu açıkça söyler.
3. **Gelişmiş arama:** Üstteki arama düğmesinden haber, yazar, e-dergi veya mekân seçilir. Bölge filtresi ve haber/dergi için tarih aralığı vardır. Kaynak sayfaları tek tek taranır; sonraki sayfa düğmesiyle devam edilir. Gösterilen sonuç sayısı bütün arşivin toplamı değildir. Kaynak kesintisinde yalnızca panel kayıtlarının gösterildiği belirtilir. Gizlenen/taslak kayıtlar sonuçlara eklenmez.
4. **Yerel duyurular:** Panel → Yerel duyurular. Bölge, kaynak kurum, HTTPS kaynak bağlantısı, son doğrulama ve bitiş zamanı gerekli alanlardır. Süresi biten ve doğrulama zamanı gelecekte olan duyurular uygulamada gösterilmez. Kesinti ve yol bilgilerini editör doğrular; kurum API'lerinden otomatik veri alınmaz.
5. **Okur anketleri:** Panel → Okur anketleri. Soru, açıklama, 2–6 farklı seçenek ve kapanış zamanı girilir. Oylar sunucuda kalıcıdır; rastgele cihaz anahtarının gizli sunucu değeriyle özeti üzerinden tekrar oyu önlenir. Aynı ankette oy verildikten sonra seçenekleri değiştirmek reddedilir. Sonuçlar uygulamada ve panel istatistiklerinde gösterilir. Cihaz verilerini silme/yeni anahtar üretme aşılabilir; hesap doğrulaması yoktur ve sonuçlar bilimsel kamuoyu araştırması değildir. Canlıya deneme anketi eklenmedi.
6. **Etkinlik hatırlatıcısı:** Rehber → Etkinlikler içindeki tarihli etkinlikte 15 dakika veya 1 saat önce seçilebilir. Kurulu uygulamada sistem bildirimi planlanır; web önizlemesinde planlanmaz. En fazla 30 hatırlatma. Profilde kaldırılabilir. Tam veri sıfırlama ve ana telefon bildirimini kapatma kayıtlı hatırlatmaları temizler. Başlangıç tarihi değişen/kaldırılan etkinliğin eski hatırlatması, uygulama güncel içerik listesini alınca iptal edilir; yeniden ekleme kullanıcıya bırakılır. Android'de özel kesin alarm izni istenmez; pil tasarrufu teslimatı geciktirebilir. Kaynak güncellenene kadar telefon çevrimdışıysa sunucu değişikliği bilinemez.
7. **Haber düzeltme bildirimi:** Haber detayının altındaki düğme özel formu açar. Haber numarası sunucuda açıklamaya eklenir. Başvuru panelde Öneri ve şikâyet kutusunda **Haber düzeltme** kategorisinde görünür. Kullanıcı Başvurularım bölümünden gizli takip koduyla yanıtı izleyebilir. Mesajlar kamuya açık değildir.
8. **Panel istatistikleri:** Son 30 günde izin veren kullanıcıların haber açılışı, kaydetme ve paylaş düğmesi olayları. Aynı cihaz/haber/olay günde bir kez sayılır. Haber açılışı tam okuma, paylaş düğmesi ise tamamlanmış paylaşım anlamına gelmez. Google Analytics toplamları değildir; tüm kullanıcıları temsil etmez. Anket sonuçları da bu bölümde yer alır. Gerçek veri yoksa sıfır/boş durum gösterilir; sahte istatistik üretilmez.

## İzin ve veri

- Yeni ölçüm amacı için **3.0 analitik izni** gerekir. Eski 2.0 tercihi yeni ölçümü açmaz. Analitik varsayılan kapalıdır.
- İzinli ölçümde rastgele cihaz anahtarı, sayısal haber numarası ve olay türü gönderilir; kullanıcı mesajı, isim, arama metni ve konum gönderilmez. Anahtarın ham hâli veritabanına yazılmaz. Günlük tekrar sayım özetleri süreli kayıtlarda, toplu sayılar 90 günlük temizlik penceresinde tutulur. Süresi dolan veriler sonraki servis/ölçüm işlemlerinde temizlenir.
- Takip ve hatırlatma tercihleri yereldir. Anket oy anahtarları metin/konum içermez. Düzeltme bildirimi mevcut özel başvuru mekanizmasını kullanır.
- Gizlilik metinleri yenilendi: https://gokturk-mobil-api.blithemole256.chatgpt.site/privacy

## Yayın ve doğrulama

- Panel sürümü 9 ve mobil API sürümü 7 başarıyla yayımlandı. Mevcut erişim ve gizli ortam ayarları korundu.
- 46 otomatik test geçti. Yeni testler anket kalıcılığı/tekrar oy/oy sonrası seçenek kilidi, yönetici erişimi, izinli ölçüm/tekrar sayımı, arama filtreleri, özel düzeltme başvurusu, günlük özet tarihi, takip sınırı ve yerel hatırlatma izin/iptal akışını kapsar.
- Gerçek haber kaynağında arama ve yazar takip içerikleri mobil tarayıcı önizlemesinde doğrulandı. Anket oy verme ve sonuç güncellemesi ayrı yerel test veritabanında doğrulandı; canlı kayıtlar kirletilmedi.
- Android 1.4.0 APK/AAB derlendi; imzalar ve 16 KB ZIP hizalaması doğrulandı. Son APK'da AD_ID, arka plan konumu, geniş medya erişimi ve kesin alarm izinleri yok.
- Yeni sürümün fiziksel telefonda yerel bildirim teslimatı ayrıca denenmelidir. Önceki sürümün telefon testlerini kullanıcı tamamladı. Bu kayıt yeni sürümün gerçek cihaz teslimatı doğrulanmış gibi yorumlanmamalıdır.
- iOS eklenti bağlantıları ve kaynak/varlık kontrolleri geçti. Windows'ta Xcode derlemesi ve gerçek iPhone teslimatı test edilemedi. Windows symlink sınırlaması nedeniyle mevcut taşınabilir SPM yol düzeni korunarak yeni eklenti bağlandı.
- Mağazaya yayın veya GitHub gönderimi yapılmadı.

## Paketler

- `gokturk-1.4.0.apk` — telefona kurulum
- `gokturk-1.4.0.aab` — Play Console paketi
- APK SHA-256: `0BCCCF31E6664BC2D74B99380656CB897EFDECFF8317FE79C2E1B6AA607244CE`
- AAB SHA-256: `D5C305928C8C297BF639A3D1FDF11AA801070F38AF1C782DF8CB9E9E9FFBBA5E`

Yerel bildirim davranışı için resmî kaynak: https://capacitorjs.com/docs/apis/local-notifications

Canlı panelde anket düzenleyicisi ve gerçek boş istatistik durumu kontrol edildi. İstatistik sayfasında içerik oluşturma/listesi gösterilmediği son yayında doğrulandı.
