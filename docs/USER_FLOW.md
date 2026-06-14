# Kullanıcı Akışı

```
                     ┌─────────────────────┐
                     │   Açılış / Yönlendirme │
                     │      (app/index)       │
                     └──────────┬───────────┘
                                 │
              profil yok ────────┼──────── profil var
                    │                          │
                    ▼                          ▼
         ┌──────────────────┐        ┌────────────────────┐
         │  (auth)/login     │        │   (tabs) ana ekran   │
         │  - E-posta giriş  │        └─────────┬──────────┘
         │  - Kayıt ol       │                  │
         │  - Misafir devam  │                  │
         └─────────┬─────────┘                  │
                    │ başarılı                   │
                    └──────────────┬─────────────┘
                                    ▼
                  ┌──────────────────────────────────────┐
                  │           Alt Navigasyon (Tabs)         │
                  │  Keşfet | Planlarım | [AI Sohbet] | Profil │
                  └──────────────────┬───────────────────┘
                                      │
        ┌──────────────┬─────────────┼───────────────┬───────────────┐
        ▼              ▼             ▼               ▼               ▼
   Keşfet          Planlarım     AI Sohbet         Profil       (FAB ile)
  "Plan oluştur"   Kayıtlı       Serbest          Hesap/çıkış    AI Sohbet
   -> Sihirbaz     planlar       sohbet
   başlat          listesi
                       │
                       ▼
              trip/[id] (Plan detayı + harita)
              - Planı Sil
```

## AI Plan Sihirbazı (3 adım)

```
Adım 1: Hedef            Adım 2: Tercihler           Adım 3: Sonuç
┌──────────────────┐    ┌────────────────────┐    ┌───────────────────────┐
│ Şehir/ülke yazılır │ -> │ Gün sayısı (1-14)   │ -> │ Harita + günlük plan    │
│ -> geocodeAsync    │    │ İlgi alanları       │    │ - Yeniden Oluştur       │
│ koordinata çevirir │    │ Tempo / Bütçe       │    │ - Planı Kaydet          │
│ Hata: "konum       │    │ -> AI plan üretimi  │    │   -> Planlarım listesi  │
│ bulunamadı"        │    │ Hata: yerel plana   │    │                          │
│                    │    │ düşülür             │    │                          │
└──────────────────┘    └────────────────────┘    └───────────────────────┘
```

## Hata durumları

| Durum | Davranış |
| --- | --- |
| Geocoding başarısız | Adım 1'de inline hata mesajı, kullanıcı tekrar dener |
| AI uç noktası yanıt vermiyor / geçersiz veri | `lib/ai.ts` otomatik olarak yerel plana düşer, kullanıcı boş ekran görmez |
| Geçersiz koordinat | `MapPreview` harita yerine bilgi kartı gösterir |
| Render hatası (herhangi bir ekran) | `ErrorBoundary` "Tekrar dene" ekranı gösterir |
| Supabase yapılandırılmamış | Giriş ekranında e-posta girişi devre dışı, "Misafir olarak devam et" aktif |
