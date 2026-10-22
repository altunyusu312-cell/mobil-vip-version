# Pulse — Mobil Haber Uygulaması Prototipi

Tarayıcıda çalışan, gerçek bir mobil uygulama hissi veren haber uygulaması prototipi.
React Native Web + TypeScript + Expo ile geliştirilmiştir.

---

## Gereksinimler

- **Node.js** 18 veya üstü → https://nodejs.org
- **npm** veya **yarn**

---

## Kurulum ve Çalıştırma

```bash
# 1. Proje klasörüne gir
cd pulse

# 2. Bağımlılıkları yükle
npm install

# 3. Web'de çalıştır (tarayıcıda mobil uygulama görünümü)
npm run web

# Veya Expo CLI ile:
npx expo start --web
```

Tarayıcı otomatik açılır: **http://localhost:8081**

---

## Diğer Platformlar

```bash
# Android (Android Studio + emülatör gerekir)
npm run android

# iOS (macOS + Xcode gerekir)
npm run ios
```

---

## Proje Yapısı

```
pulse/
├── App.tsx                        # Ana giriş, desktop phone container
├── index.js                       # Expo registerRootComponent
├── app.json                       # Expo konfigürasyonu
├── src/
│   ├── context/
│   │   └── AppContext.tsx         # Dark mode + bookmark state
│   ├── data/
│   │   └── news.ts                # Mock haber verileri
│   ├── theme/
│   │   ├── colors.ts              # Light/dark renk sistemi
│   │   └── typography.ts         # Yazı stilleri
│   ├── components/
│   │   ├── Header.tsx             # Üst bar (logo, tarih, ikonlar)
│   │   ├── BottomNavigation.tsx   # Alt navigasyon (5 sekme)
│   │   ├── CategoryTabs.tsx       # Yatay kategori filtresi
│   │   ├── FeaturedNewsCard.tsx   # Büyük öne çıkan haber kartı
│   │   ├── NewsCard.tsx           # Küçük haber listesi kartı
│   │   ├── BreakingNews.tsx       # Son dakika bandı
│   │   └── BookmarkButton.tsx     # Kaydet ikonu (animasyonlu)
│   ├── screens/
│   │   ├── HomeScreen.tsx         # Keşfet — ana sayfa
│   │   ├── CategoryScreen.tsx     # Gündem — kategoriler
│   │   ├── SearchScreen.tsx       # Arama ekranı
│   │   ├── SavedScreen.tsx        # Kaydedilenler
│   │   ├── ProfileScreen.tsx      # Profil & ayarlar
│   │   ├── NewsDetailScreen.tsx   # Haber detay
│   │   └── NotificationsScreen.tsx # Bildirimler
│   └── navigation/
│       └── AppNavigator.tsx       # Ekran yönetimi (state tabanlı)
└── web/
    └── index.html                 # Web giriş noktası
```

---

## Özellikler

| Özellik | Durum |
|---|---|
| Mobil uygulama görünümü (desktop'ta) | ✅ |
| Light / Dark mod | ✅ |
| Haber kaydetme (localStorage) | ✅ |
| Kategori filtreleme | ✅ |
| Arama (mock data üzerinde) | ✅ |
| Haber detay ekranı | ✅ |
| Bildirimler ekranı | ✅ |
| Profil & ayarlar ekranı | ✅ |
| Android/iOS'a taşınabilir yapı | ✅ |

---

## Notlar

- Backend, authentication ve gerçek API yoktur — prototip amaçlıdır.
- Kaydedilen haberler `localStorage`'da tutulur (sayfa yenilemede kalır).
- Desktop tarayıcıda ~400px genişliğinde telefon çerçevesi gösterilir.
- Pencere 480px altına indiğinde tam ekran mobil moduna geçer.
