# Göktürk Kelime — 1.5.0

Ana sayfadaki **Kelime** kısayolundan veya Profil → Keşfet ve takip et → Göktürk Kelime üzerinden açılır.

- Türkçe beş harfli kelime, altı tahmin; Türkçe ekran klavyesi ve fiziksel klavye desteği.
- Günlük kelime Türkiye saatiyle gece yarısında değişir. Hedef havuzu ve sabit karıştırma tüm cihazlarda aynıdır; sonraki sürümlerde günlük eşitliği korumak için mevcut hedef havuzunu değiştirmeyin.
- Sınırsız alıştırma; oyun başına en fazla iki harf konumu ipucu. Günlük oyunda ipucu yoktur.
- Zor mod ilk geçerli tahminden veya ipucundan önce seçilir. Yeşil konumlar, sarı harflerin konum ve adet bilgisi korunur.
- Günlük ve alıştırma istatistikleri ayrıdır. Günlük seri, başarı oranı ve deneme dağılımı gösterilir. İpuçlu alıştırmalar işaretlenir.
- Mavi/turuncu renk seçeneği, hareket azaltma, ekran okuyucu açıklamaları ve uygulamanın açık/koyu teması desteklenir.
- Sonuç paylaşımı yalnızca renkli kutuları, tarihi ve deneme sayısını içerir. Kelimeleri içermez. Paylaşım yalnızca kullanıcının düğmeye basmasıyla açılır.

Oyun mobil paketteki dosyalarla çevrimdışı çalışır. Yeni hesap, sunucu, izin veya ücretli servis gerektirmez. Tahminler ve oyun istatistikleri analitik servisine gönderilmez. Yerel kayıt anahtarı `gokturk_kelime_v1`; tamamlanan son 730 sonuç ve son 730 günlük oyun saklanır. Uygulama verileri silinirse oyun kayıtları da silinir. Depolama hatası ekranda belirtilir.

Yerleşik kelime listesi bir oyun sözlüğüdür; tüm Türkçe sözcükleri kapsamaz. Günlük hedefler daha dar, yaygın sözcüklerden oluşan sabit havuzdan seçilir.

Doğrulama: `node --test tests/wordle*.test.mjs`; diğer uygulama testleri `node --test tests/*.test.mjs`. Telefon boyutlarında tarayıcı görünümü ve dokunmatik giriş kontrol edilir. Yeni APK'nın gerçek cihaz üzerinde son kullanıcı testi ayrıca yapılmalıdır.
