# Mobil görünüm — 1.4.1

29 Ekim 2026 · Android versionCode 12

- Ana sayfadaki büyük ve tekrar eden başlıklar sadeleştirildi. Varsayılan “Bugüne bakış” yerine “Gündem”, büyük özellik kartı yerine daha kompakt “Günün özeti” alanı kullanılıyor. Panelden verilen özel başlık korunur.
- Başlangıçta ve sonradan oluşturulan tam sayfa ekranlarında geri düğmesi ilk sıraya ve sola alındı. Başlıklar aynı hizaya getirildi; geri düğmesi 44 × 44 piksel. Metin oku yerine ortak çizim kullanılıyor. Bildirim başlığı, işlem düğmesi ve rozet aynı satırda düzenlendi.
- Aramada başlık sabit kalırken alanlar, filtreler ve sonuçlar tek gövdede kayıyor. Yatay ve kısa ekranlarda sonuç alanı kaybolmuyor.
- Yatay/dikey kenar boşlukları, alt menü, yazı satırları, dergi ızgarası, rehber sekmeleri, yazar profili, form alanları ve profil bilgi kutuları düzenlendi.
- 320 pikselde profil bilgi kutularının kırpılması giderildi. Büyük yazı/yüksek kontrast kullanımı korundu. iOS giriş alanlarında yakınlaştırmayı önlemek için 16 piksel alt sınırı korundu.
- Panelin vurgu rengi koyu ve yüksek kontrast temaların okunabilir renklerini artık satır içi stil ile ezmiyor. Özel gündüz vurgu rengi korunuyor.

## Kontroller

- 320×640, 360×800, 390×844, 412×915, 430×932, 768×1024 ve 844×390 önizlemelerinde ana kabuk ve başlık genişliği, menü ve yatay taşma kontrol edildi.
- Durum çubuğu için 28, sistem tuşları için 48 piksel boşlukla altı ana bölüm kontrol edildi. Yatayda 44'er piksel yan güvenli alan ve 21 piksel alt boşlukla başlık, menü, geri düğmesi ve arama kontrol edildi.
- Geri düğmesinin solda kaldığı ve 44×44 olduğu beş boyutta ölçüldü. 320 pikselde büyük yazı/yüksek kontrast, profil kutuları ve koyu tema kontrol edildi.
- 48 otomatik test geçti. Yeni iki test, geri düğmesinin mevcut tıklama işlevini/dinamik sayfalardaki sırasını ve arama sonuçları yenilenirken sorgu/filtre olaylarının korunmasını doğrular.
- Android APK/AAB derlemesi, imzaları ve ZIP hizalaması doğrulandı. Paket içindeki son web varlıkları kaynaklarla karşılaştırıldı.
- iOS dosyaları eşitlendi ve proje/varlık kontrolü geçti. Xcode derlemesi ve bu sürümün gerçek iPhone testi Windows'ta yapılmadı.
- Ekran ölçümleri tarayıcı ve güvenli alan simülasyonlarıdır; tüm telefon modellerinde fiziksel test yapıldığı iddia edilmez.
- Sunucu verileri ve panel yayını değiştirilmedi. GitHub'a gönderilmedi.

## Dosyalar

- Telefona kurulum: `gokturk-1.4.1.apk`
- Play Console: `gokturk-1.4.1.aab`
- Ana sayfa: `mobile-1.4.1-home.png`
- Geri düğmesi: `mobile-1.4.1-back.png`
- Ölçüm kaydı: `scratch/responsive-1.4.1-checks.json`
- APK SHA-256: `5AB5C1D5DB713AFB927E7642F4B7F737FF06F704B74E008DE8133B23C9321164`
- AAB SHA-256: `D8EFCBCB78C6890D5FD666A5D73A2EB4582BF26842FBB65E54A97F388796CB6A`
