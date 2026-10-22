Görev: Göktürk Dergisi mobil arayüzünü incele. Mevcut sayfa düzenini, iskeletini ve alışıldık Türk haber/dergi akışını (Header, Canlı Durum Şeridi, Son Dakika, Kategori Hapları, Büyük Manşet Slider'ı, Alt Haber Kartları, Alt Menü) KORU. Ancak bu tasarımı sıradan, kaba, yapay zeka şablonu hissettiren görünümünden çıkarıp aynı yapının en "ELİT, RAFİNE ve LÜKS" editoryal versiyonuna yükselt.

Aynı yerleşimi koruyarak şu görsel ve tematik iyileştirmeleri uygula:

---

### 1. KURUMSAL RENK VE ZEMİN ELİTİZMİ (KIRMIZI - BEYAZ - ANTRASİT)
- **Kırmızı Dokunuşu:** Parlak çiğ kırmızıyı tamamen kaldır. Yerine prestijli dergilerin (TIME, Monocle) kullandığı zengin **editoryal yakut kırmızısı (#B91C1C)** tonunu entegre et. Kırmızıyı tüm ekranı boğmak için değil; logo, kategori pill vurgusu, son dakika canlılık noktası ve aktif tab göstergesinde bir mücevher gibi kullan.
- **Aydınlık Zemin:** Saf plastik beyaz yerine sıcak, lüks mat kağıt tonu (`#FBFBFB` veya `#F8F9FA`).
- **Karanlık Mod (Dark Mode):** Çirkin zift siyahını sil; lüks İsviçre saat/otomobil arayüzleri gibi derin titanyum füme (`#111215`) zemin ve zarif fildişi/kemik rengi metinler kullan. Kart zeminleri `#18191E` olsun.
- **Çizgiler & Sınırlar:** Sert gri çerçeveleri kaldır; sadece transparan ipeksi sınırlar (`rgba(0,0,0,0.05)` / dark modda `rgba(255,255,255,0.06)`) kullan.

---

### 2. AYNI İSKELET, DAHA RAFİNE DETAYLAR (ELEMAN BAZINDA DÖNÜŞÜM)

1. **Header (Üst Bar):**
   - Düzeni koru: Solda Transparan Logo (koyu modda beyaz kutusu olmayan), sağda Arama ve Bildirim ikonları.
   - İkonları ve butonları küçült, satırın dikey yüksekliğini incelt, arka plana lüks buzlu cam efekti (`backdrop-filter: blur(20px)`) ver.

2. **Canlı Durum Şeridi (Hava & Trafik):**
   - Aynı metinleri (`Göktürk 19°C Parçalı Bulutlu` ve `Hasdal Yolu: Akıcı 14 dk`) koru.
   - Ancak bunu kaba bir kutu yerine, header'ın hemen altına oturan, fontları 12px olan, zarif ve ince iki minik editoryal rozet (chip) şeklinde yatayda ortala.

3. **Son Dakika Bandı:**
   - Kırmızı alarm kutusu hissini yok et. Soluna canlı yanıp sönen zarif bir kırmızı nokta (`pulse effect`), yanına ince bir "SON DAKİKA" etiketi koy ve haberi tek satırda akıcı, asil bir tipografiyle ver.

4. **Kategori Hapları (TÜMÜ, GÖKTÜRK, KEMERBURGAZ...):**
   - Kaba buton kenarlıklarını kaldır.
   - Yalnızca seçili olan kategori rafine kırmızı bir zemin (`#B91C1C`) ve beyaz metin alsın; diğerleri şeffaf zemin üzerinde zarif koyu gri metin olarak yatay kaydırılsın.

5. **Büyük Manşet Slider'ı (Asıl Dönüşüm):**
   - Manşet düzeni aynen kalsın, ancak üzerindeki o kaba siyah yuvarlak okları (`<` ve `>`) ile devasa siyah `4/4` kutusunu kaldır. Mobil parmak kaydırma (touch swipe) hissi ver.
   - Görselin köşelerini lüks squircle (`border-radius: 18px`) yap.
   - Manşet başlığının fontunu zarif bir editoryal serife (Playfair Display veya Newsreader) çek; satır aralığını ferahlat.
   - Slider göstergesini (dots) görselin altına, aktif olanı hafif uzayan zarif kırmızı bir çizgi olacak şekilde yerleştir.

6. **Alt Haber Kartları (Güncel Haber Akışı):**
   - Haber listesini koru: Sol tarafta 2 satırlık şık serif başlık + okuma süresi/saat, sağ tarafta 1:1 kare rounded pürüzsüz fotoğraf.
   - Kartlar arasındaki mesafeleri aç, gereksiz çerçeve çizgilerini kaldırıp gözü yormayan editoryal bir liste haline getir.

7. **Bottom Navigation Bar (Alt Menü):**
   - Yerleşimi 5 ikonlu native tab bar olarak koru: Akış, E-Dergi, Rehber, Bize Bildir, Profil.
   - Arka plana yarı saydam cam efekti (`backdrop-filter: blur(20px)`), aktif sekmeye ise kurumsal yakut kırmızısı renk ve altına 3px mikro bir gösterge noktası ekle.
   - `padding-bottom: calc(8px + env(safe-area-inset-bottom));` ile modern çerçevesiz ekranlara tam oturt.

---

### 3. TİPOGRAFİ VE EMOJİ TEMİZLİĞİ
- Arayüzde hiçbir yerde standart telefon emojisi (💊, 🍽️️, 🚗, ⭐) kalmasın; tüm ikonlar 1.5px stroke monokrom şık SVG ikonlar olsun.
- Başlıklar prestijli bir gazete/dergi serif fontu, arayüz butonları ise modern sans-serif (Inter/SF Pro) olsun.

Mevcut HTML yapısını ve haber portalı iskeletini kökten değiştirmeden, sadece CSS stillerini, renk tonlarını, padding/margin dengelerini ve görsel hiyerarşisini yukarıdaki elit tasarım kurallarına göre yenile.