# Göktürk yönetim paneli

Panel: https://gokturk-yonetim.blithemole256.chatgpt.site

Paneli oluşturan ChatGPT hesabıyla giriş yapın. Erişim yalnızca sahibine açıktır. Mobil okurların hesap açması gerekmez.

Üst çubuktaki ay/güneş düğmesiyle koyu ve açık tema arasında geçiş yapabilirsiniz. Tercih aynı tarayıcıda hatırlanır; ilk kullanımda cihazın tema seçimi izlenir. Tema sayfa çizilmeden önce uygulanır.

## Kullanım

- **Haberler:** Kaynak API haberleri doğrudan listelenir; “Sonraki” ile eski sayfalara geçebilirsiniz. “Düzenle” tam haber metnini açar. Yeni içerikte “Yayınla” düğmesini kullanın. “Kaydet” seçili yayın durumunu korur; taslaklar mobilde görünmez.
- **Yayın yeri:** Haber akışı, Manşet + haber akışı ve Son dakika + haber akışı seçenekleri kategori alanından bağımsızdır. Haber kategorisini ayrıca seçin.
- **Kaldır / Çöp kutusu:** Kayıt uygulamadan kaldırılır, panelde çöp kutusunda tutulur. “Geri yükle” yeniden yayınlar. Haber sitesinin kendi kaydını silmez. Dar ekranlarda da içerik kartında Kaldır düğmesi görünür.
- **İhbar kutusu:** Yeni başvuruların açıklamasını, seçili konumunu ve fotoğraflarını inceleyin. Durum ve özel editör notu ekleyin. CSV dışa aktarımı mevcut filtredeki kayıtları alır.
- **E-Dergi, yazarlar, kategoriler:** Kaynak API ve yerel kayıtlar ilgili listelerde birlikte görünür. Yazarın “Yazıları” düğmesi API köşe yazılarını açar. Yeni köşe yazısını ilgili yazar numarasına bağlayın.
- **Mekânlar / etkinlikler:** Uygulamada Rehber → Mekânlar ve Rehber → Etkinlikler ayrı alanlarına gider. Telefon, adres ve tarih alanları editördedir.
- **Hikâyeler, bildirimler, rehber telefonları:** Uygulamadaki mevcut sabit içerikler de panelde listelenir; eklenebilir, düzenlenebilir ve kaldırılabilir.
- **Canlı servisler:** API hava durumu, döviz ve nöbetçi eczane yanıtlarını gösterir. Bu servis verileri kaynaktan okunur.
- **Uygulama ayarları:** Karşılama başlığı, vurgu rengi, iletişim bilgileri ve ihbar/sesli haber/hikâye görünürlüğünü değiştirin. Ayarlar uygulamanın sonraki açılışında alınır.
- **İşlem geçmişi:** Yönetim işlemlerinin kimin tarafından ve ne zaman yapıldığını görüntüleyin.

Güncel Android paketi **1.2.0 / sürüm kodu 5** sürümüdür. İçerik türlerinin doğru ekrana gitmesi, kaldırma ve açık uygulamada yenileme için bu APK yüklenmelidir. Uygulama görünürken yaklaşık 2 saniyede bir panel yayınlarını kontrol eder; uygulamaya geri dönünce ve akışı aşağı çekince de günceller. Eski APK'lar için önceki API yanıtı korunmuştur; yeni APK `bootstrap?v=2` kullanır. Önceden e-posta yöntemiyle gönderilmiş başvurular geriye dönük aktarılmaz. Vektör splash ve sesli haber özellikleri korunur.

Mevcut haber sitesi yalnızca okunan bir kaynaktır. Bu paneldeki değişiklikler mobil yayın veritabanına uygulanır; haber sitesinin kendi yönetimine yazma erişimi eklenmemiştir.

## Teknik işletim

İki ayrı Site vardır; kimlikler ilgili `.openai/hosting.json` dosyalarında tutulur:

- `admin-site`: özel panel; kimliği doğrulanmış istekleri sunucudan mobil servise iletir.
- `mobile-api-site`: açık mobil API; D1 `DB` ve özel R2 `BUCKET` bağları. Herkese açık işlemler yalnızca yayınlanmış ayar/içerik okuma ve ihbar göndermedir. Yönetim uçları sunucu anahtarı ister.

Çalışma ortamı değişkenleri (değerleri kaynak dosyalarına yazmayın):

| Site | Değişkenler |
| --- | --- |
| Panel | `GATEWAY_URL`, gizli `ADMIN_SERVICE_KEY` |
| Mobil API | `GATEWAY_MODE=true`, gizli `ADMIN_SERVICE_KEY`, gizli `NOVA_API_KEY` |

Gizli anahtarlar Sites çalışma ortamında tanımlıdır; APK'ya veya tarayıcı koduna eklenmez. İhbar görselleri yalnızca doğrulanmış yönetim istekleriyle okunur. Bir saat içinde aynı istemciden en fazla 10 geçerli ihbar denemesi kabul edilir. Güncelleme çakışmaları eski kaydın üzerine yazmak yerine yeniden yükleme ister.

Kaynak değişikliklerinde Sites kaynak eşitleme ve paketleme aracını kullanın, tam gönderilmiş commit'ten oluşturulmuş paketi yayınlayın. Admin özel, mobil servis açık erişimde kalmalıdır. D1 değişiklikleri `db/schema.ts` üzerinden oluşturulmuş şema migration dosyalarıyla yapılır.

## Kontroller

Node 22 ile:

```text
node --test tests/audio.test.mjs tests/admin-bridge.test.mjs
node --experimental-sqlite --test tests/control.test.mjs tests/catalog.test.mjs
node scripts/check-ios.mjs
```

Canlı kontroller: eski/yeni bootstrap 200; anahtarsız yönetim 401. Gerçek API haberleri yerel panelde sayfalı görüntülendi, tam haber metni editörde açıldı. Yerel geçici kayıtta yayınlama, kaldırma ve geri yükleme test edildi. Canlı mobil önizlemede kaynak + panel haberleri ve 7 mekân kartı doğru yerlerde görüntülendi; etkinlikler ayrı sekmede. Üretime test kaydı eklenmedi.

Windows'taki yerel Cloudflare motoru `write EOF` nedeniyle açılamadı. Yönetim ekranı aynı React bileşeniyle `scripts/preview-control.mjs` üzerinden, gerçek rota kodu ve geçici SQLite veritabanıyla kontrol edildi. Bu önizleme yalnızca loopback üzerinde çalışır ve yayın paketine dahil değildir. Canlı panelin hesap girişinden sonraki akışı sahip hesabıyla ayrıca kontrol edilmelidir. iOS kaynakları eşitlendi; Xcode derlemesi ve cihaz testi macOS gerektirir.

2026-10-23: Hikâye kısa adı, düğme metni/hedefi, isimden yazar seçimi, tam biyografi yükleme, mekân puanı ve etkinlik adres/telefon alanları tamamlandı. Yeni mobil kaynaklarda yalnızca içerik değiştiğinde ekranlar yenilenir; görünür uygulama 2 saniyede bir kontrol eder, ön plana ve internete dönünce hemen kontrol eder. Kurulu eski sürümler kendi yenileme aralığını kullanır. Yeni iOS derlemesi gerekir.
