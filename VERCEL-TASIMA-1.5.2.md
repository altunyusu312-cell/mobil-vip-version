# Vercel taşıması — 12 Kasım 2026

## Yayın adresleri

- Gizlilik: https://gokturk-app.vercel.app/privacy
- Yayıncı/iletişim: https://gokturk-app.vercel.app/contact
- Veri silme talebi: https://gokturk-app.vercel.app/data-deletion — belirgin e-posta başvuru yolu, silme kapsamı ve mevcut saklama bilgileri; otomatik silme formu değildir.
- Mobil API: https://gokturk-app.vercel.app/api/mobile
- Panel: https://gokturk-studio.vercel.app
- Vercel proje kimliği: `prj_wLRnen1V01FxnZMmXohjuzuI4yZi`, proje `gokturk-app`.
- Vercel takım kimliği: `team_CyIxWfWuMFjH6o7i8QTVaGSh`.

Aktif API Vercel Functions üzerinde; yapılandırılmış kayıtlar Vercel Marketplace üzerinden bağlanan Turso `gokturk-mobile-db` veritabanında, başvuru dosyaları özel Vercel Blob `gokturk-mobile-files` deposunda tutulur. Bunlar ChatGPT Sites depolarına yönlenen bir vekil değildir. Gizlilik ve iletişim sayfaları ayrıca API/veritabanı çağrısı gerektirmeden statik olarak sunulur.

## Taşınan veriler ve güvenlik

Son geçişte kaynak kısa süreli donduruldu. 13 içerik, 1 başvuru, 11 ayar kaydı, 36 işlem kaydı ve 1 süreli limit kaydı aktarıldı. Beş tablonun sıralı alanlarından hesaplanan SHA-256 özetleri kaynak ve hedefte eşleşti. 41.350 baytlık 1 ihbar görselinin SHA-256 özeti de doğrulandı. Hesapların parola özetleri, hesap sürümleri ve mevcut takip anahtarı özetleri korundu; hesaplar sıfırlanmadı.

NOVA ve Firebase hizmet yapılandırması kaynak sunucudan hedef sunucuya HTTPS ile aktarıldı. Bu değerler yerel kaynaklara veya APK'ya aktarılmadı. Yapılandırma, ayrı bir Vercel gizli ortam anahtarıyla AES-256-GCM kullanılarak şifrelenen özel Blob nesnesinde saklanır. Turso ve Blob erişim değerleri Vercel proje ortamında tutulur. Yeniden kurulum/yedek geri yükleme bu şifreleme anahtarını da gerektirir; gizli değerleri Git'e eklemeyin.

Kaynak aktarım anahtarı kaldırıldı. Hedef aktarım süresi sıfıra çekildi ve normal üretim dağıtımından `/api/migration` dosyası çıkarıldı (404). Saklanan taşıma doğrulaması özel depodaki `system/migration-proof.json` nesnesidir. Geçici aktarım parçaları ve eski kaynak depo kopyası henüz silinmedi.

## Eski sürümler

Eski `chatgpt.site` API adresi, eski paketlerin geçişi için yeni Vercel API'ye sunucu tarafından yönlendirir. Eski adrese erişim ChatGPT Sites koşullarına bağlı kalır; bağımsız çalışan sürüm **1.5.2 / 16** ve sonrasıdır. Kaynak D1/R2 kopyası aktif yazma deposu değildir ve kendiliğinden güncel bir yedek haline gelmez. Yeni veri yalnızca hedefte yazılır; eski kopyaya dönmek yeni kayıtların kaybına yol açabileceğinden doğrulanmış geri taşıma olmadan eski yayın sürümüne dönmeyin.

## Android paketi

- `gokturk-1.5.2-v16.aab`: Play Console'a yüklenecek paket.
- `gokturk-1.5.2-v16.apk`: son fiziksel telefon kontrolü için imzalı APK.
- Paket: `com.gokturkdergisi.app`, versionCode `16`, versionName `1.5.2`, minSDK `24`, targetSDK `36`.
- AAB SHA-256: `5C5965D4BA295AB718509EB651BFDA50DBD6395F6DF449E6944CB3A4C9CD2B64`.
- Önceki yayın imzası korundu; APK imzası ve AAB imzası doğrulandı, APK 16 KB zip hizalama kontrolü geçti.
- Paketlenmiş Android kaynaklarında eski `chatgpt.site` bağlantısı kalmadığı kontrol edildi.

Play Console'da gizlilik URL'sini yeni adresle değiştirin ve taslaktaki 14/15 yerine 16 kodlu paketi kullanın. Mağaza gönderimi bu çalışma kapsamında yapılmadı. Yeni APK gerçek telefonda henüz test edilmedi; yeni bir iOS arşivi üretilmedi.

## Doğrulama

Canlı Vercel bootstrap ve yetkili yönetim durumu 34 birleştirilmiş kayıtla 200; haber kataloğu 25 gerçek kaynak haberiyle 200; Firebase yapılandırması hazır; site okuma bağlantısı hazır. Yetkisiz yönetim isteği 401. Eski API bootstrap 200 ile aynı kayıtları verdi. Gizlilik/iletişim adresleri girişsiz 200. Bu kontroller toplu telefon bildirimi göndermedi.

Son ortak doğrulamada 33 arka uç, taşıma, bildirim, mobil bağlantı/gizlilik/servis ve panel oturum/SEO testi geçti. Mobil API TypeScript kontrolü, kaynak geçiş derlemesi, Android release derlemesi ve panel production derlemesi tamamlandı. Canlı panelin gerçek hesap olmayan tek bir giriş denemesi beklenen 401 sonucunu verdi; böylece panelin yeni API ve hesap deposuna eriştiği doğrulandı. Mevcut hesaplarla başarılı giriş kullanıcı tarafından ayrıca kontrol edilmelidir.

## Bakım

`node scripts/prepare-legal-site.mjs` gizlilik/iletişim kaynaklarını hazırlar. `node scripts/prepare-vercel-mobile.mjs` API'yi Vercel için derler. Normal dağıtım yalnızca `api/service.mjs`, statik sayfalar ve paket/yapılandırma dosyalarını içermelidir; `api/migration.mjs` normal yayına eklenmemelidir. Ortam dosyaları, anahtarlar, özel kullanıcı kayıtları ve dosyalar dağıtım kaynak listesine alınmaz.

Turso Starter ücretsiz planıyla kuruldu; ücretli plana geçilmedi. Vercel ve sağlayıcı kotaları ilgili hesaplardan yönetilir; hizmetin sonsuza kadar ücretsiz veya kesintisiz kalacağı garanti edilmez. Vercel proje ve depolarını silmek uygulamayı etkiler. ChatGPT üyeliği ise yeni hizmetlerin barındırma bağımlılığı değildir.
