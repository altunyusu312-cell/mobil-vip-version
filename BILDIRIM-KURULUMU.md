# Firebase telefon bildirimleri

Firebase projesi `gokturk-dergisi`, Android/iOS kimliği `com.gokturkdergisi.app`.
Admin ve mobil API canlıya alınmıştır. Sunucudan gerçek OAuth ve FCM `validate_only` denemesi HTTP 200 ile doğrulanmıştır. Bu kontrol, telefona teslimat doğrulaması değildir.

## Derleme ve yapılandırma

- Android için `android/app/google-services.json`, iOS için `ios/App/App/GoogleService-Info.plist` dosyalarını güvenli kaynaktan ekleyin. Bu dosyalar Git dışında tutulur; yeni bilgisayarda ve bulut derlemesinde ayrıca sağlanmalıdır.
- iOS plist dosyası Xcode App hedefine kaynak olarak bağlıdır. iOS derlemesi öncesinde dosyanın bulunması gerekir.
- Sunucu hizmet hesabı özel anahtarı yalnızca mobil API ortamındaki gizli `FCM_SERVICE_ACCOUNT` değerinde tutulur. Uygulamaya, APK'ya veya Git'e eklenmez.
- Firebase HTTP v1 açıktır. Gönderim hesabının rolü kullanıcı onayıyla Firebase Cloud Messaging API Admin olarak ayarlanmıştır.
- `npm run sync` Android kaynaklarını hazırlar. iOS için macOS üzerinde `npm run sync:ios` kullanın; Windows'ta SPM symlink oluşturma yetkisi gerekebilir.
- Apple APNs anahtarı ve uygun Push Notifications provisioning ayarı henüz tamamlanmamıştır. iOS teslimatı hazır değildir.

## Kullanım

1. Güncel uygulamada Profil → Telefon Bildirimleri → Bildirimleri aç ile izin verin ve Firebase aboneliğinin tamamlanmasını bekleyin.
2. Android 1.2.2 bildirim kanalını açılışta oluşturur. Telefonun gerçek uygulama/kanal izni kontrol edilir; Telefon ayarları düğmesi uygulamanın bildirim ayarlarını açar.
3. Panelde bildirimi Yayında olarak kaydedin, ardından Telefona gönder düğmesini kullanın. Yalnızca yayınlamak uygulama içindeki kutuyu günceller.
4. Gönderim, izin veren abonelerin herkese açık `gokturk_public` konusuna yapılır. Bu konuya kişisel veya özel içerik göndermeyin.
5. Aynı kayıt tekrar gönderilmez. Sunucu yanıtı belirsiz kaldığında tekrar gönderim otomatik yapılmaz. Firebase kabulü teslimat garantisi değildir.

## Cihaz doğrulaması bekliyor

Redmi 12 üzerinde izinler açıkken Firebase kayıt isteği `SERVICE_NOT_AVAILABLE` hatası vermiştir. Bu cihazda bildirim kaydı ve gerçek teslimat henüz doğrulanmamıştır. Mobil internet/Wi-Fi karşılaştırması, VPN/özel DNS ve Google Play Hizmetleri durumu kontrol edilmelidir. Bildirim izninin açık olması tek başına Firebase aboneliğinin tamamlandığını göstermez.

FCM için ayrıca mesaj başına gönderim ücreti yoktur; barındırma hizmetinin kotası ayrıdır. Analytics bu entegrasyonda etkinleştirilmez.
