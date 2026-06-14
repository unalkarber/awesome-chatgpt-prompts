# AI Gezi Rehberi — Mobil Mimari

React Native + Expo (SDK 56, expo-router) ile geliştirilmiş, yapay zeka destekli
kişisel gezi planlayıcı mobil uygulaması.

## Teknoloji yığını

| Katman | Seçim | Not |
| --- | --- | --- |
| Framework | Expo SDK 56 (managed) | `expo-router` ile dosya tabanlı yönlendirme |
| Dil | TypeScript (strict) | `tsconfig.json` -> `expo/tsconfig.base` |
| State yönetimi | Zustand | `src/store/*` — auth, plan sihirbazı, kayıtlı planlar |
| Backend | Supabase (Auth + Postgres) | İsteğe bağlı; yapılandırılmazsa "misafir + yerel depolama" moduna düşer |
| Yerel depolama | `@react-native-async-storage/async-storage` | Misafir profili ve kayıtlı planlar |
| Harita | `expo-maps` (Apple/Google Maps) | iOS/Android native; web'de koordinat özetine düşer |
| Konum | `expo-location` | Serbest metinden koordinat üretimi (geocoding) |
| İkonlar | `@expo/vector-icons` | Ionicons |

## Tasarım dili

Beyaz/bej yüzeyler + tek bir turuncu vurgu rengi, koyu mod yok.
Tüm renk/boşluk/tipografi sabitleri `src/constants/theme.ts` içinde:

- `Colors.background` (#FFFFFF), `Colors.surface` / `Colors.surfaceAlt` (bej tonları)
- `Colors.primary` (#FF7A30) — birincil butonlar, FAB, vurgular
- `Spacing`, `Radius`, `FontSize` — tüm ekranlarda tutarlı ölçüler

## Klasör yapısı

```
mobile-app/
  src/
    app/                      # expo-router rotaları
      _layout.tsx             # Root Stack + ErrorBoundary + auth init
      index.tsx                # Giriş yönlendirmesi (auth durumuna göre)
      (auth)/
        login.tsx              # Giriş / Kayıt / Misafir
      (tabs)/
        _layout.tsx            # Alt navigasyon (ortada AI Sohbet FAB'ı)
        index.tsx               # Keşfet
        plans.tsx               # Planlarım
        chat.tsx                # AI Sohbet
        profile.tsx             # Profil
      plan-wizard/
        index.tsx               # 1. Adım: Hedef seçimi
        preferences.tsx          # 2. Adım: Gün/ilgi alanı/tempo/bütçe
        result.tsx               # 3. Adım: Oluşturulan plan + harita
      trip/[id].tsx              # Kayıtlı plan detayı
    components/                 # Yeniden kullanılabilir UI bileşenleri
    store/                       # Zustand store'ları
    lib/                          # Supabase, AI, geocoding, validasyon
    types/                        # Paylaşılan TypeScript tipleri
    constants/theme.ts            # Tasarım sistemi sabitleri
```

## Ekranlar ve kullanıcı akışı

1. **Giriş (`(auth)/login`)** — E-posta ile giriş/kayıt (Supabase) veya
   "Misafir olarak devam et" (yerel profil, AsyncStorage).
2. **Keşfet (`(tabs)/index`)** — Karşılama, "AI Plan Sihirbazı"nı başlatan
   büyük aksiyon kartı, ilham önerileri.
3. **AI Plan Sihirbazı (`plan-wizard/*`)** — 3 adımlı modal akış:
   - Adım 1: Hedef şehir/ülke girilir, `expo-location` ile koordinata
     çevrilir (`lib/geocode.ts`).
   - Adım 2: Gün sayısı, ilgi alanları, tempo ve bütçe seçilir.
   - Adım 3: `lib/ai.ts` ile plan üretilir, harita + günlük program gösterilir,
     "Planı Kaydet" ile `useTripsStore` üzerinden AsyncStorage'a yazılır.
4. **Planlarım (`(tabs)/plans`)** — Kayıtlı planların listesi, boş durumda
   sihirbazı başlatan CTA.
5. **AI Sohbet (`(tabs)/chat`)** — Alt navigasyonun ortasındaki turuncu FAB
   ile öne çıkarılan sohbet ekranı (`lib/chat.ts`).
6. **Profil (`(tabs)/profile`)** — Kullanıcı bilgisi, backend durumu, çıkış.

## Durum yönetimi (Zustand)

- `useAuthStore` — oturum/misafir profili, giriş/kayıt/çıkış, Supabase
  yapılandırılmamışsa misafir moduna düşer.
- `usePlanWizardStore` — sihirbazın adım durumu, geocoding ve AI çağrılarını
  yönetir, tip güvenli `error` alanı ile UI'ya geri bildirim verir.
- `useTripsStore` — kayıtlı planları AsyncStorage ile okur/yazar.

## AI entegrasyonu ve hata yönetimi

- `EXPO_PUBLIC_AI_API_URL` tanımlıysa `lib/ai.ts` ve `lib/chat.ts` bu uca
  POST eder; tanımsızsa **yerel, deterministik bir plan/öneri** üretir, böylece
  uygulama backend olmadan da tam çalışır.
- Uzak çağrılar `AbortController` ile zaman aşımına (20s) sahiptir; hata veya
  geçersiz cevapta otomatik olarak yerel plana düşülür (infinite loop / boş
  ekran riski yok).
- `lib/validation.ts` -> `isValidCoordinate` tüm harita/marker render'larından
  önce çalışır; geçersiz koordinatlarda `MapPreview` kullanıcıya anlaşılır bir
  yedek mesaj gösterir.
- `components/error-boundary.tsx` kök düzeyde render hatalarını yakalar ve
  "Tekrar dene" seçeneği sunar.

## Ortam değişkenleri

`.env.example` dosyasına bakın. Tüm değişkenler `EXPO_PUBLIC_` önekiyle
build zamanında bundle'a gömülür:

- `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_AI_API_URL` (opsiyonel)

## Çalıştırma

```bash
cd mobile-app
npm install
npm run start   # veya: npm run ios / npm run android / npm run web
```
