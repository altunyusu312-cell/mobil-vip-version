# Göktürk — iOS 1.2.0

Android ile aynı haber arayüzünü kullanan Capacitor iOS projesi.

22 Ekim 2026: Xcode simülatör derlemesi, gerçek cihaz arşivi, IPA paketlemesi ve 10 ses/açılış testi başarılı.

[Başarılı derleme ve indirme](https://github.com/altunyusu312-cell/mobil-vip-version/actions/runs/39749767578)

## Ücretsiz Apple hesabıyla kurulum

1. Derleme sayfasında **Artifacts → Gokturk-iOS** çıktısını indirip ZIP'i açın.
2. Windows'a [resmi Sideloadly](https://sideloadly.io/) uygulamasını kurun ve iPhone'u USB ile bağlayın.
3. `Gokturk-iOS-Unsigned.ipa` dosyasını seçip kendi ücretsiz Apple hesabınızla imzalayıp yükleyin.
4. iPhone isterse geliştiriciye güvenin ve Geliştirici Modu'nu açın.

Bu IPA imzasızdır; Safari'den dosyaya dokunmak doğrudan kurmaz. Ücretsiz hesapla imza yaklaşık 7 gün geçerlidir ve yenilenmelidir. Apple parolası veya doğrulama kodunu depoya eklemeyin. TestFlight/App Store dağıtımı için Apple Developer üyeliği gerekir. Fiziksel iPhone'da kurulum ve kullanım henüz test edilmedi.

Ayrıntılar: [iOS kurulumu](IOS_KURULUM.md).

## Yeniden derleme

**Actions → Build iOS → Run workflow**. Mac satın almanız veya Apple imzalama bilgilerini GitHub'a eklemeniz gerekmez. GitHub hesabının macOS Actions kullanım sınırları geçerlidir.
