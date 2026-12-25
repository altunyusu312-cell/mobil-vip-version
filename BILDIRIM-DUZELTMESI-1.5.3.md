# Android uygulama açıkken telefon bildirimi — 1.5.3 (18)

Önceki sürümde Android uygulaması ekrandayken FCM `notificationReceived` olayı sadece uygulama içinde kısa mesaj ve içerik yenilemesi oluşturuyordu. Bu sürüm, aynı durumda Göktürk Haberleri kanalında hemen bir sistem bildirimi oluşturur.

- Yalnızca izin verilmiş ve uygulama içinden etkinleştirilmiş Android bildirimleri için çalışır.
- Uygulama arka plandayken FCM'nin sistem bildirimini çoğaltmaz. iOS'un yerel foreground sunumu ayrıca kopyalanmaz.
- Aynı mesaj kimliğiyle gelen tekrarlar tek bildirime indirilir.
- Etkinlik hatırlatmalarıyla ayrı bildirim kimliği aralığı kullanılır. Habere dokununca ilgili haber açılır; etkinlik dinleyicisi haber yönlendirmesini devralmaz.

İlgili doğrulamalar: `node --test tests/push-foreground.test.mjs tests/push-permission.test.mjs tests/reminders.test.mjs tests/push.test.mjs`.

Fiziksel cihaz doğrulaması: APK'yı mevcut uygulamanın üzerine yükleyin. Telefon bildirimleri açıkken panelden yeni bir test bildirimi gönderin. Önce uygulama ekranda, sonra ana ekrandayken iki farklı bildirimle deneyin; aynı kayıt yeniden gönderilemez. Üstten açılır görünüm ve ses, telefonun kanal ayarları ve Rahatsız Etmeyin moduna da bağlıdır.

Bu düzeltme uygulama paketindedir; yalnızca paneli veya sunucuyu yenilemek eski APK'daki davranışı değiştirmez. Firebase'in mesajı kabul etmesi tek bir telefona teslim garantisi değildir. Bu bilgisayardaki kontroller fiziksel telefon testi değildir.
