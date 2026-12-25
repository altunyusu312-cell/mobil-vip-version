# Göktürk Dergisi — iOS

iOS 15 ve üstünü hedefleyen gerçek Capacitor/Xcode projesi `ios/App/App.xcodeproj` içindedir. Güncel haber arayüzü Android ve web ile aynı kaynaktan hazırlanır. Paket kimliği: `com.gokturkdergisi.app`.

## Mac üzerinde çalıştırma

Node.js 22 veya üstü ve Xcode 26 veya üstü gerekir. Bağımlılıklar Swift Package Manager ile çözülür; CocoaPods kurulumu gerekmez. Mac'e Windows'taki `node_modules` klasörünü taşımayın; `npm ci` o makineye uygun bağımlılıkları kurar.

```sh
npm ci
npm run sync:ios
npm run check:ios
npm run open:ios
```

Xcode'da **App** şemasını ve bir iPhone simülatörünü seçip Run'a basın. Gerçek iPhone için **Signing & Capabilities → Team** alanında kendi Apple geliştirici takımınızı seçin. İmza veya takım bilgisi kaynak koduna eklenmemiştir.

`npm run sync:ios` her web değişikliğinden sonra yeniden çalıştırılmalıdır. Güncel iOS sürüm bilgileri Android ile aynı: **1.5.3 (18)**. Uygulama API adresi `https://gokturk-app.vercel.app/api/mobile` olarak hazırlanır.

### Firebase ve telefon bildirimleri

`GoogleService-Info.plist` Git'e gönderilmez. Firebase konsolundaki **com.gokturkdergisi.app** iOS uygulamasına ait gerçek dosyayı Mac'te `ios/App/App/GoogleService-Info.plist` konumuna yerleştirin, ardından tekrar `npm run sync:ios` çalıştırın. Android bildirimlerini de derlemek için Android'e ait `google-services.json`, `android/app/google-services.json` konumuna ayrıca konmalıdır.

iOS Firebase dosyası olmadan proje arayüz ve simülatör testi için derlenebilir; uzaktan bildirimler yapılandırılmış sayılmaz. Dosya varsa Xcode derleme aşaması onu uygulama paketine kopyalar. Dosya sonradan kaldırılırsa önceki derlemeden kalmış kopyayı temizler; sahte Firebase yapılandırması üretilmez.

Gerçek iPhone push testi için dosyanın yanında Apple Developer takımında Push Notifications yetkisi, doğru provisioning profile ve Firebase Cloud Messaging ayarlarında APNs anahtarı gerekir. Android'de çalışan bildirimler iPhone'da APNs bağlantısının hazır olduğunu göstermez. Firebase hizmet hesabı anahtarını veya APNs özel anahtarını kaynak koduna eklemeyin.

Ücretsiz Apple kişisel takımı Push Notifications yetkisini desteklemiyorsa, yalnızca arayüzü fiziksel telefonda denemek için yerel Xcode projesindeki Push Notifications capability'sini kaldırabilirsiniz. Bu, bildirim testi değildir; ücretli takımda gerçek push testi yapılırken capability geri eklenmelidir. Simülatörün imzasız bulut derlemesi için takım seçilmez.

## Windows üzerinden bulut derlemesi

Kaynaklar GitHub'a gönderildiğinde `.github/workflows/build-ios.yml` macOS üzerinde çalışır. Actions içinden **Build iOS → Run workflow** ile de başlatılabilir. Kaynaklar `altunyusu312-cell/mobil-vip-version` özel deposuna gönderildi ve ilk bulut derlemesi başarıyla tamamlandı.

Başarılı çalışmanın çıktıları:

- `Gokturk-iOS-Simulator.zip`: Mac'teki iOS Simulator'a yüklenebilir uygulama.
- `Gokturk-iOS-Unsigned-Archive.zip`: İmzalanmamış cihaz arşivi; iPhone'a doğrudan yüklenemez ve TestFlight paketi değildir.
- `Gokturk-iOS-Unsigned.ipa`: Gerçek cihaz derlemesinden hazırlanan, kişisel imzalama için IPA. Dosyayı iPhone'da açarak kuramazsınız; önce aşağıdaki imzalama işlemi gerekir.
- `Gokturk-iOS-Unsigned.ipa.sha256`: IPA bütünlük özeti.

## Ücretli Apple Developer hesabı olmadan Windows'tan deneme

Bulut derlemesi için ücretli Apple Developer hesabı gerekmez. GitHub Actions erişimi ve macOS çalıştırıcısı kullanım hakkı gerekir; özel depolarda hesabın dakika/bütçe sınırları geçerlidir. Bu bilgisayardaki hazırlık, bulutta başarılı bir Xcode derlemesi yapıldığı anlamına gelmez.

1. GitHub'da **Actions → Build iOS → Run workflow** çalıştırılır.
2. Çalışma başarıyla bittiğinde **Gokturk-iOS** çıktısı indirilir ve ZIP açılır.
3. Windows'a [Sideloadly'nin resmi sitesinden](https://sideloadly.io/) kurulum yapılır; resmi sayfadaki Apple sürücüsü gereksinimleri tamamlanır.
4. iPhone USB ile bağlanır, bilgisayara güvenilir ve Sideloadly'de cihaz seçilir.
5. `Gokturk-iOS-Unsigned.ipa` seçilir; kişisel ücretsiz Apple hesabıyla imzalanıp cihaza gönderilir. Apple parolası ve doğrulama kodu sohbet, kaynak kodu veya GitHub'a eklenmez; yalnızca kurulum aracında girilir.
6. iPhone isterse Ayarlar'dan geliştiriciye güvenilir ve Geliştirici Modu açılır.

Ücretsiz hesaptaki imza genellikle 7 gün geçerlidir; uygulama düzenli olarak yeniden imzalanmalıdır. Bu yol kişisel cihaz testi içindir; TestFlight/App Store yayını değildir. Gerçek cihazda ses, arka plan ve açılış davranışları ayrıca denenmelidir.

Kaynaklar: [Sideloadly](https://sideloadly.io/faq.html), [Apple kişisel hesap sınırları](https://developer.apple.com/help/account/basics/about-your-developer-account).

TestFlight/App Store dağıtımı için Apple Developer hesabı, uygulama kaydı, imzalama ve Xcode Organizer üzerinden dağıtım gerekir. Bu proje bu hesaplara erişim veya yayınlama işlemi yapmaz.

## iOS uyarlamaları

- Geçerli `capacitor://` içerik şeması; güvenli HTTPS haber istekleri korunur.
- Çentik, ana ekran göstergesi ve yatay ekran güvenli boşluklarını CSS yönetir; ikinci bir otomatik native inset eklenmez.
- Marka ikonu, açık/koyu sistem görünümüne uyumlu yerel açılış ekranı.
- Haber paylaşımında iOS paylaşım menüsü ve geçerli web bağlantıları.
- Kullanıcının dokunmasıyla konum alma; izin verilmezse elle yer seçimi korunur. Arka plan konum takibi yapılmaz.
- Tema değişiminde okunaklı durum çubuğu; uygulama içinde Safari kurulum uyarısı gizlenir.
- Sesli haber, yerel Türkçe konuşma motoru, arka plan ses oturumu ve kilit ekranı komutları: [ayrıntılar](SESLI_HABER.md).

`src/native-adapter.js` yerel bağlantıları içerir. `npm run prepare:web`, bu dosyayı paketleyip web ve `www` dosyalarını eşitler; iOS eşitlemesi bu adımı otomatik çalıştırır. Web değişikliklerinden sonra `npm run sync:ios` çalıştırın.

## Doğrulama durumu

22 Ekim 2026 tarihinde 1.2.0 (5) sürümünün gerçek Xcode bulut derlemesi tamamlandı: [başarılı GitHub Actions çalışması](https://github.com/altunyusu312-cell/mobil-vip-version/actions/runs/39749767578). Simülatör derlemesi, fiziksel cihaz için imzasız arşiv, IPA paketlemesi ve 10 ses/açılış testi başarılı. Kaynak commit: `0d24ac6c36103c35be5eada854df65b464ab981f`. Bu sonuç cihazda kurulum veya kullanım testinin tamamlandığı anlamına gelmez.

Windows'ta proje oluşturma, iOS eşitlemesi, JavaScript paketleme ve XML/asset bütünlüğü kontrol edilebilir. Xcode derlemesi ve iPhone testleri Mac gerektirir; bu adımların başarısı yerel eşitleme sonucundan çıkarılamaz. Güncel bildirim entegrasyonunun iPhone üzerinde doğrulanması yukarıdaki Firebase/APNs adımlarına bağlıdır.

Mac'te açılışı, açık/koyu temayı, arama ve haber kaydetmeyi, iPhone/iPad döndürmeyi, klavyeyle aramayı, izin verilen/reddedilen konumu ve paylaşımı kontrol edin. Mağaza gönderiminde gizlilik beyanlarını kullandığınız gerçek servislerle eşleştirin.

Resmi kaynaklar: [Capacitor ortam kurulumu](https://capacitorjs.com/docs/getting-started/environment-setup), [iOS ayarları](https://capacitorjs.com/docs/ios/configuration).
