Görev: Mevcut mobil webview haber/dergi prototipini (Göktürk Dergisi) incele ve arayüzü jenerik "yapay zeka çıktısı / sıkıştırılmış web sitesi" görünümünden tamamen arındırarak Apple News / NYT / TIME standartlarında, kurumun ana renkleri olan KIRMIZI ve BEYAZ kimliğini asil bir editoryal lüks ile taşıyan, kusursuz bir mobil deneyime (UI/UX) dönüştür.

Aşağıdaki kurumsal kimlik, dark mode, tipografik, görsel ve teknik kurallara harfiyen uyarak kodları refactor et:

---

### 1. KURUMSAL RENK PALETİ: KIRMIZI & BEYAZ DENGESİ (ASİL EDİTORYAL DİL)
- **Kurumsal Kırmızı Kullanımı:** Ucuz ve göz yoran çiğ/fosforlu kırmızıyı kaldır. Yerine güven veren, rafine bir editoryal yakut/karmen kırmızısı tonu belirle:
  - Marka Kırmızısı: `#C8102E` veya `#B91C1C` (Dark mod için hafif yumuşatılmış `#E11D48` veya `#EF4444`).
  - Kural: Kırmızıyı tüm arka planlara basıp ekranı boğma. Kırmızı; logo, aktif tab indikatörü, önemli kategori rozetleri (tag), 'Son Dakika' vurgusu ve kritik aksiyon butonlarında imza (accent) rengi olarak kullanılmalı.
- **Aydınlık Tema (Light Theme):**
  - Zemin: Saf dijital beyaz yerine gözü dinlendiren, kağıt dokusu hissi veren sıcak editoryal kırık beyaz (`#FBFBFB` veya `#F8F9FA`). Kart zeminleri saf beyaz (`#FFFFFF`).
  - Çizgiler: Sert gri kenarlıklar yerine ultra ince transparan sınırlar (`rgba(0, 0, 0, 0.05)`).

---

### 2. DARK THEME REVİZYONU (ÇİRKİN VE GÖZ YORAN SİYAHI DÜZELT)
Mevcut çirkin, kontrastı bozuk ve pikselleri ezen dark mode'u tamamen sıfırla ve şu standartlara oturt:
- **Zemin:** Gözü kanatan saf zift siyah (`#000000`) KULLANMA. Derin ve sofistike bir antrasit/titanyum füme kullan (`#121316` veya `#18181B`).
- **Kart ve Yüzey Derinliği (Elevation):**
  - Seviye 1 (Ana Zemin): `#121316`
  - Seviye 2 (Haber Kartları & Barlar): `#1C1D22` veya `#222328`
  - Seviye 3 (Açılır Menü & Bottom Sheet): `#27282E`
- **Metin Kontrastı:** Koyu zemine çiğ beyaz (`#FFFFFF`) metin basıp halelenme (glare) yaratma. Ana metinler için yumuşatılmış krem/kemik beyazı (`#F1F1F2`), ikincil metinler ve açıklamalar için zarif kurşuni (`#94A3B8`).
- **Kırmızı Dengesi:** Dark modda kırmızı parlama yapmasın; opak kırmızı zeminler yerine transparan kırmızı vurgular kullan (Örn: `background: rgba(225, 29, 72, 0.12); color: #FB7185; border: 1px solid rgba(225, 29, 72, 0.25)`).

---

### 3. TİPOGRAFİ VE EMOJİ TEMİZLİĞİ
- **Emoji Temizliği:** Arayüzdeki tüm standart telefon emojilerini (`💊`, `🍽️`, `📺`, `⭐`, `🚗`, `📍`) tamamen kazı. Yerlerine 1.5px stroke kalınlığında minimalist SVG ikonlar (Lucide / Phosphor Icons) yerleştir.
- **Font Hiyerarşisi:**
  - Manşet ve Başlıklar: Güçlü editoryal serif veya modern editorial display font (Newsreader, Playfair Display veya Cormorant Garamond).
  - Arayüz ve Gövde Metni: iOS/Android yerel sistem fontları (SF Pro Display / Inter / Roboto) ile ferah satır aralığı (`line-height: 1.6`).
- **Gürültüyü Temizle:** "20. Yıl", "Dergi & Gazete", "Ümit Öner Medya Grubu", "v2.5.0 Bundle" gibi alt alta yığılmış tüm küçük alt etiketleri temizle; logoyu tek parça, saygın ve net sun.

---

### 4. HEADER & BİLGİ ŞERİDİ DÜZENİ
- Mevcut durumdaki dikey yığılmayı (Header + Hava/Trafik Şeridi + Kırmızı Kayan Yazı) tek bir kompakt ve nefes alan alana indirge:
  - Header: Solda Göktürk Dergisi kırmızı vurgulu kurumsal logosu/tipografisi, sağda bildirim ikonu ve profil avatarı.
  - Canlı Veri Kapsülü: Hava durumu ve Hasdal yolu trafiğini ekranı kaplayan kaba şeritler yerine, header'ın hemen altına zarif mikro bir kapsül (chip bar) olarak koy (`19°C Parçalı Bulutlu • Hasdal 14 dk akıcı`).
  - Son Dakika: Kırmızı sirenli kayan yazıyı kaldır. Yalnızca kritik durumlarda beliren, solunda kırmızı bir canlı nokta (pulse effect) olan, tek satırlık ve dokunulduğunda habere uçuran minimal bir pill/badge yapısına çevir.

---

### 5. YENİDEN TASARLANACAK BOTTOM NAVIGATION BAR (ALT MENÜ)
Mevcut alt menüyü tamamen sil ve saf native iOS/Android TabBar mimarisinde yeniden oluştur:
- **Sekme Yapısı (Maksimum 5 Sekme):**
  1. `Akış` (Gazete/Haber ikonu)
  2. `E-Dergi` (Açık kitap/sayfa ikonu)
  3. `Rehber` (Nöbetçi Eczane ve Mekanlar için pusula/harita ikonu)
  4. `Bize Bildir` (İhbar Masası için megafon/kalem ikonu)
  5. `Profil / Ayarlar` (Kullanıcı ikonu)
- **Tasarım & Native Standartlar:**
  - `backdrop-filter: blur(20px)` ve hafif yarı saydam arka plan (translucent glassmorphism).
  - Modern çerçevesiz ekranlar için mutlaka alt güvenli alan ekle: `padding-bottom: calc(8px + env(safe-area-inset-bottom));`.
  - Aktif Sekme: Kurumsal kırmızı dolgu ikon (`#C8102E`) ve ikonun hemen altında mikro kırmızı bir gösterge noktası (dot indicator).
  - Hissiyat: Tıklamalarda native micro-bounce efekti (`transform: scale(0.92); transition: transform 0.15s ease;`).

---

### 6. MODAL VE ETKİLEŞİMLER (NATIVE BOTTOM SHEET)
- Masaüstü tarzı "Pop-up" pencerelerini (Eczaneler, İhbar Formu, Dergi Arama) tamamen kaldır.
- Yerlerine aşağıdan yukarı pürüzsüzce kayarak açılan, üstünde tutma çubuğu (drag handle bar) bulunan ve aşağı çekilerek kapatılabilen modern **Bottom Sheet / Drawer** yapısı kur.
- Sayfa ilk açıldığında ekrana fırlayan "Telefona Yükle / APK / PWA" uyarısını ana ekrandan sil; bunu Profil/Ayarlar menüsü altına göm.

---

### 7. WEBVIEW PERFORMANS & NATIVE CSS
Sayfadaki tüm mobil web hissini sıfırlamak için global CSS'e şunları entegre et:
```css
* {
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
}
body {
  -webkit-user-select: none;
  user-select: none;
  overscroll-behavior-y: none;
}
.article-content {
  -webkit-user-select: text;
  user-select: text;
}