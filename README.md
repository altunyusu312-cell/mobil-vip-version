# Göktürk Dergisi — tüm proje

Android ve iOS sürüm kaynakları, mobil web arayüzü, özel yönetim paneli ve mobil API bu depoda birlikte tutulur. Güncel mobil sürüm 1.5.0 (13).

Mobil uygulamadaki Göktürk Kelime; günlük Türkçe kelime oyunu, sınırsız alıştırma, zor mod, ipuçları ve cihazda saklanan istatistikler sunar. Kullanım ve doğrulama bilgileri [kelime oyunu rehberinde](WORDLE-KULLANIM.md) bulunur.

## Klasörler

- `index.html`, `assets/`, `src/`: güncel mobil arayüz, tema, splash, sesli haber ve panel bağlantısı.
- `android/`: Capacitor Android projesi ve yerel konuşma servisi.
- `ios/`: Capacitor iOS projesi ve yerel konuşma eklentisi.
- `admin-site/`: özel erişimli web yönetim paneli, içerik düzenleme, çöp kutusu ve ihbar yönetimi.
- `mobile-api-site/`: mobil bootstrap, içerik ve ihbar API'si.
- `tests/`, `scripts/`: doğrulamalar, web paketleme ve önizleme araçları.
- `pulse/`: önceki Expo prototipi; güncel mağaza paketinin kaynağı kökteki Capacitor projesidir.

## iOS — Mac

Node.js 22 veya üzeri ve Xcode 26 veya üzeri gerekir.

```sh
npm ci
npm run sync:ios
npm run open:ios
```

Xcode'da `App` hedefinin Signing & Capabilities bölümünde kendi Team hesabınızı seçin. İmza ve üyelik koşulları için [iOS kurulum rehberine](IOS_KURULUM.md) bakın.

## Android

JDK 21 ve Android SDK kurulu olmalıdır. Makinenizde `JAVA_HOME` ve SDK yolunu Android Studio üzerinden veya yerel `android/local.properties` dosyasıyla yapılandırın.

```sh
npm ci
npm run sync
npm run open:android
```

Yayın imzası için mevcut Android anahtarını ve `android/keystore.properties` dosyasını güvenli bir yoldan aktarın. Bu dosyalar Git'te bulunmaz. Yayınlanmış uygulamayı güncellerken mevcut imzalama kimliğini koruyun.

## Yönetim paneli ve API

Kurulum, ortam değişkenleri ve çalışan adresler [ADMIN-PANEL.md](ADMIN-PANEL.md) içindedir. İki servisin bağımlılıkları kendi klasörlerinde kurulur. Veritabanı şeması ve migration dosyaları kaynaklarda bulunur; canlı veritabanı, ihbar fotoğrafları ve sunucu sırları Git'e kopyalanmaz. Canlı servislerin gizli değerleri mevcut barındırma ortamında kalır.

## Kontroller

```sh
node --test tests/audio.test.mjs tests/admin-bridge.test.mjs tests/catalog.test.mjs tests/control.test.mjs
npm run check:ios
```

`check:ios` öncesinde `npm run sync:ios` yapılmalıdır. Windows'taki dosya kontrolleri Xcode derlemesinin yerine geçmez. `.github/workflows/build-ios.yml` gerçek macOS derlemesi ve kişisel imzalama için imzasız IPA üretir.

Yerel şifreler, imzalama anahtarları, makineye özel ayarlar, bağımlılıklar, üretilmiş APK/IPA ve geçici çalışma dosyaları `.gitignore` ile dışarıda tutulur. Ekran görüntüleri ve kullanım belgeleri depoya dahildir.
