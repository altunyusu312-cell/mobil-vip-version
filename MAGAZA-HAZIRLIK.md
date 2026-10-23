# Kurumsal mağaza yayını — 23 Ekim 2026

Yerel değişiklikler GitHub’a gönderilmemiştir.

Tamamlananlar:
- Android compileSdk ve targetSdk 36; uyumlu Android Gradle Plugin 8.9.1.
- Analitik isteği yalnızca açık izinle gönderilir; izin geri alındığında durur.
- Uygulama içi ve HTML gizlilik metinlerinde başvuru mesajları ve sunucu kayıtlarının silinmesi açıklanır.
- Çevrimdışı tam metin, canlı trafik ve interaktif dergi için doğrulanmayan mağaza vaatleri kaldırıldı.
- Android/iOS paket içerikleri aynı kaynaklardan hazırlanır.

Yayın öncesi kalanlar:
- Öneri/şikâyet API’si ve panel güncellemesi canlıya alınmalı. Şu an yalnızca yerel kaynakta ve testte hazırdır. Sites yayın süreci Git kaynağını gönderdiğinden kullanıcı izin vermeden yayın yapılmadı.
- Kuruluş hesabının gerçek tüzel kişi, D-U-N-S ve iletişim/alan adı doğrulamalarını mağaza konsollarında tamamlayın. Kişisel hesaplara özgü 12 testçi/14 gün şartı kurumsal hesap için esas alınmaz.
- Play Haber ve Dergi beyanı, Veri Güvenliği, yaş derecelendirmesi ve medya oynatma foreground service beyanı gerçek uygulamaya göre doldurulmalı.
- Gizlilik ve iletişim URL’leri herkese açık ve çalışır olmalı; yerel metin güncellemeleri web sitesine de aktarılmalı.
- iOS: Xcode 26/iOS 26 SDK ile arşiv, SDK gizlilik raporu, App Privacy beyanları, gerçek iPhone/iPad izin, paylaşım, arka plan ses ve ağ kesintisi testleri.
- Android: gerçek cihazda konum reddi, fotoğraf seçimi, ses, klavye, büyük yazı ve API 36 kenardan kenara ekran testi.
- Sunucu hizmet sağlayıcılarının gerçek saklama ve aktarım uygulamaları kuruluş tarafından teyit edilmelidir; kod incelemesi hukuki uygunluk veya mağaza kabul garantisi değildir.

Kaynaklar:
https://support.google.com/googleplay/android-developer/answer/11926878?hl=en
https://developer.android.com/build/releases/about-agp
https://developer.apple.com/app-store/review/guidelines/
https://developer.apple.com/news/upcoming-requirements/
