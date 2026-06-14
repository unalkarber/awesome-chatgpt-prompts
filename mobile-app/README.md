# AI Gezi Rehberi (Mobil)

Yapay zeka destekli kişisel gezi planlayıcı — React Native + Expo (expo-router).

Mimari, ekran akışı ve veritabanı şeması için [`docs/`](./docs) klasörüne
bakın:

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — teknoloji yığını, klasör
  yapısı, durum yönetimi, AI entegrasyonu
- [`docs/USER_FLOW.md`](./docs/USER_FLOW.md) — ekranlar arası akış
- [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md) — Supabase tablo şeması

## Başlangıç

```bash
npm install
cp .env.example .env   # opsiyonel: Supabase / AI uç noktası ekleyin
npm run start          # veya: npm run ios / npm run android / npm run web
```

Backend yapılandırılmadan da çalışır: giriş ekranında **"Misafir olarak
devam et"** seçeneğiyle uygulamayı tüm özellikleriyle (AI Plan Sihirbazı, AI
Sohbet, Planlarım) keşfedebilirsiniz — bu modda planlar cihazda
(`AsyncStorage`) saklanır.

## Özellikler

- **Keşfet** — AI Plan Sihirbazı'nı başlatan ana ekran
- **AI Plan Sihirbazı** — 3 adımda (hedef → tercihler → sonuç) kişisel gezi
  planı oluşturur, haritada gösterir
- **Planlarım** — kaydedilen planların listesi ve detayı
- **AI Sohbet** — alt navigasyondaki turuncu aksiyon butonuyla açılan sohbet
- **Profil** — hesap bilgisi, backend durumu, çıkış
