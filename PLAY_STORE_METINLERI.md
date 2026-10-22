# GÖKTÜRK DERGİSİ — GOOGLE PLAY CONSOLE MAĞAZA GİRİŞİ & BEYAN PAKETİ

Bu dosya, uygulamanızı Google Play Console'a yüklerken ihtiyaç duyacağınız tüm resmi metinleri, görselleri ve anket cevaplarını içerir. Kopyala-yapıştır yaparak doğrudan kullanabilirsiniz.

---

## 1. TEMEL MAĞAZA LİSTELEME BİLGİLERİ (Store Listing)

### Uygulama Adı (App Title - Maks. 30 Karakter)
```text
Göktürk Dergisi & Gazetesi
```

### Kısa Açıklama (Short Description - Maks. 80 Karakter)
```text
Göktürk ve Kemerburgaz'ın bağımsız haber, e-dergi ve yerel yaşam rehberi.
```

### Tam Açıklama (Full Description - Maks. 4000 Karakter)
```text
Göktürk Dergisi ve Gazetesi Resmi Mobil Uygulaması

Ümit Öner Medya Grubu bünyesinde 20 yılı aşkın süredir yayın hayatını sürdüren Göktürk Dergisi ve Gazetesi, bağımsız ve ilkeli yerel gazetecilik anlayışını en ileri mobil teknolojiyle cebinize taşıyor.

Göktürk, Kemerburgaz ve Eyüpsultan bölgesinin nabzını tutan uygulamamız; son dakika gelişmelerinden özel röportajlara, e-dergi sayılarından nöbetçi eczanelere kadar bölge sakinlerinin ihtiyaç duyduğu her şeyi tek bir ekranda sunar.

ÖNE ÇIKAN ÖZELLİKLER:

• SON DAKİKA & GÜNCEL HABERLER:
Bölgesel ve ulusal gündemi, özel araştırma dosyalarını ve flaş haberleri anlık olarak takip edin.

• E-DERGİ & DİJİTAL ARŞİV:
Göktürk Dergisi'nin basılı sayılarının yüksek çözünürlüklü dijital versiyonlarını interaktif olarak sayfaları çevirerek okuyun.

• NÖBETÇİ ECZANELER & CANLI BİLGİLER:
Göktürk ve Kemerburgaz bölgesindeki güncel nöbetçi eczanelere, tek tıkla telefonla arama ve haritada yol tarifi alma imkanıyla anında ulaşın. Canlı hava durumu ve Hasdal yolu trafik durumunu takip edin.

• BİZE BİLDİR (İHBAR MASASI):
Bölgenizde şahit olduğunuz yol, altyapı, çevre sorunlarını veya ilginç gelişmeleri fotoğraf ve konum ekleyerek doğrudan editör masamıza iletin.

• GÖKTÜRK MEKAN & YAŞAM REHBERİ:
Bölgenin seçkin restoranları, kafeleri, veterinerleri, sağlık merkezleri ve hizmet noktalarına kolayca erişin.

• GÖZ YORMAYAN TİTANYUM KOYU MOD:
Gece okumaları için özel olarak geliştirilmiş koyu antrasit tema ile konforlu bir okuma deneyimi yaşayın.

• ÇEVRİMDIŞI OKUMA & KAYDEDİLENLER:
İnternetiniz olmasa bile daha sonra okumak istediğiniz haberleri kaydedin ve çevrimdışı okuyun.

• HESAPSIZ & ÖZGÜR KULLANIM:
Uygulamayı kullanmak için üye olmanız gerekmez. Kişisel verileriniz cihazınızda güvendedir, üçüncü taraf reklam takipçileriyle paylaşılmaz.

Yayın Sahibi: Ümit Öner Medya Grubu
Web Sitemiz: https://www.gokturkdergisi.com
İletişim: info@gokturkdergisi.com
```

---

## 2. GRAFİK VE GÖRSEL VARLIKLAR (Graphics Checklist)

| Varlık Türü | Boyut / Özellik | Projedeki Konumu | Durum |
| :--- | :--- | :--- | :---: |
| **Uygulama Simgesi** | 512 x 512 px, 32-bit PNG | `assets/icon-512.png` | ✅ **Hazır** |
| **Özellik Grafiği (Banner)** | 1024 x 500 px, JPG/PNG | `assets/feature-graphic.jpg` | ✅ **Hazır** |
| **Ekran Görüntüleri** | 1080 x 1920 px (Min 4 Adet) | Telefon üzerinden veya emülatörden alınabilir | 📱 Hazırlanacak |

---

## 3. GOOGLE PLAY CONSOLE "VERİ GÜVENLİĞİ" (DATA SAFETY) ANKETİ CEVAPLARI

Console'da **"Uygulama İçeriği > Veri Güvenliği"** adımlarını doldururken bu cevapları seçiniz:

1. **Veri Toplama ve Paylaşma:**
   - *Uygulamanız kullanıcı verilerini topluyor veya paylaşıyor mu?*
   - **Cevap:** **EVET** (Sadece kullanıcı isteğiyle konum ve ihbar formu alındığı için).

2. **Toplanan Veri Türleri:**
   - **Konum (Location) -> Yaklaşık Konum & Hassas Konum:**
     - *Toplanıyor mu?* -> **EVET**
     - *Paylaşılıyor mu?* -> **HAYIR**
     - *İşlenme amacı:* **Uygulama İşlevselliği (App Functionality)** (Kullanıcı "Bize Bildir" formunda konum eklemek istediğinde anlık olarak alınır).
     - *Kullanıcı bu verinin toplanmasını isteğe bağlı olarak mı seçer?* -> **EVET** (Kullanıcı izin vermezse hazır ilçe merkezi kullanılır).
   - **Fotoğraflar ve Videolar:**
     - *Toplanıyor mu?* -> **EVET** (Yalnızca kullanıcının ihbar için seçtiği 1-3 adet fotoğraf).
     - *Paylaşılıyor mu?* -> **HAYIR**
     - *İşlenme amacı:* **Uygulama İşlevselliği** (Haber ihbarı için kullanıcı tarafından yüklenir).
   - **Kişisel Bilgiler (Ad, Telefon, E-posta):**
     - *Toplanıyor mu?* -> **EVET** (Yalnızca "Bize Bildir" formunu dolduran kişinin iletişim bilgisi).
     - *Paylaşılıyor mu?* -> **HAYIR**

3. **Güvenlik Uygulamaları:**
   - *Veriler aktarılırken şifreleniyor mu (HTTPS)?* -> **EVET**
   - *Kullanıcılar verilerinin silinmesini talep edebilir mi?* -> **EVET** (Uygulama içi "Önbelleği ve Geçmişi Sıfırla" veya kvkk@gokturkdergisi.com üzerinden).
   - *Uygulamanızda kullanıcı hesabı oluşturma var mı?* -> **HAYIR** (Zorunlu hesap silme web linki gereksiniminden muaftır).

---

## 4. DİĞER GOOGLE PLAY POLİTİKA BEYANLARI

* **Gizlilik Politikası Bağlantısı:**
  - `https://www.gokturkdergisi.com/gizlilik-politikasi` (Veya projedeki `privacy.html` dosyasının sunucunuzdaki canlı linki).
* **Haber Uygulamaları (News Apps):**
  - *Uygulamanız bir haber uygulaması mı?* -> **EVET**
  - *Yayıncı Doğrulaması:* Ümit Öner Medya Grubu, Web: https://www.gokturkdergisi.com, Künye Linki: https://www.gokturkdergisi.com/kunye.html
* **Reklamlar:**
  - *Uygulamanız reklam içeriyor mu?* -> **HAYIR** (Harici reklam SDK'sı bulunmadığı için).
* **Uygulama Erişimi (App Access):**
  - *Tüm işlevler kısıtlama olmadan kullanılabilir mi?* -> **Tüm işlevler özel erişim gerektirmeden kullanılabilir** (Şifre/Giriş gerekmez).
* **İçerik Derecelendirmesi (IARC):**
  - *Kategori:* **Haberler ve Dergiler (News & Magazines)**
  - *Şiddet/Cinsellik:* **HAYIR** (Standart tarafsız haber metinleri).
  - *Derece:* **PEGI 3 / Genel / Everyone (12+)** onaylanacaktır.

---

## 5. DERLENEN BUNDLE DOSYASI (AAB) & İMZALAMA BİLGİLERİ

Mağazaya yüklenecek imzalı dosyanız:
```text
android/app/build/outputs/bundle/release/app-release.aab
```
*Bu dosya Android 15 (API 35) hedefli, 64-bit optimize edilmiş ve Google Play App Signing uyumlu olarak imzalanmıştır.*

### İmza (Keystore) Bilgileri:
* **Dosya:** `android/app/gokturk-release-key.jks`
* **Alias:** `gokturkkey`
* **Şifre:** `GokturkMedia2026!`
* **Yapılandırma:** `android/keystore.properties` üzerinden otomatik okunur.
*(Bu keystore dosyasını ve şifresini güvenli bir yerde saklayınız; gelecekteki tüm uygulama güncellemelerinde aynı anahtar kullanılacaktır).*

