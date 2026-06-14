# Supabase Veritabanı Şeması

Uygulama şu anda kayıtlı planları **AsyncStorage** üzerinde yerel olarak
tutar (`src/store/useTripsStore.ts`), böylece Supabase yapılandırılmadan da
çalışır. Aşağıdaki şema, gerçek backend bağlanırken (`EXPO_PUBLIC_SUPABASE_URL`
/ `EXPO_PUBLIC_SUPABASE_ANON_KEY`) `useTripsStore`'un Supabase'e taşınması
için referans olarak hazırlanmıştır.

```sql
-- profiles: auth.users ile bire bir, ek profil bilgisi
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default 'Gezgin',
  created_at timestamptz not null default now()
);

-- trips: AI Plan Sihirbazı ile oluşturulan ve kaydedilen gezi planları
create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  destination text not null,
  summary text not null default '',
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamptz not null default now()
);

-- trip_days: bir plana ait günler
create table public.trip_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_number integer not null,
  title text not null
);

-- trip_activities: bir güne ait aktiviteler
create table public.trip_activities (
  id uuid primary key default gen_random_uuid(),
  trip_day_id uuid not null references public.trip_days (id) on delete cascade,
  time text not null,
  title text not null,
  description text not null default '',
  category text not null default 'Genel'
);

-- chat_messages: AI Sohbet geçmişi (opsiyonel kalıcılık)
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
```

## Row Level Security (RLS)

Tüm tablolarda RLS açılmalı ve her kullanıcı yalnızca kendi verisine erişmeli:

```sql
alter table public.trips enable row level security;
alter table public.trip_days enable row level security;
alter table public.trip_activities enable row level security;
alter table public.chat_messages enable row level security;

create policy "Kullanıcı kendi planlarını yönetir"
  on public.trips for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Kullanıcı kendi gün/aktivite verisine erişir"
  on public.trip_days for all
  using (exists (
    select 1 from public.trips t
    where t.id = trip_days.trip_id and t.user_id = auth.uid()
  ));

create policy "Kullanıcı kendi aktivite verisine erişir"
  on public.trip_activities for all
  using (exists (
    select 1 from public.trips t
    join public.trip_days d on d.trip_id = t.id
    where d.id = trip_activities.trip_day_id and t.user_id = auth.uid()
  ));

create policy "Kullanıcı kendi sohbet geçmişine erişir"
  on public.chat_messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

## Koordinat doğrulama

`latitude`/`longitude` alanları `lib/validation.ts` içindeki
`isValidCoordinate` ile aynı kurallara uymalıdır: `-90..90` /
`-180..180` aralığı ve `(0, 0)` (null island) hariç. AI'dan veya
geocoding'den gelen geçersiz koordinatlar veritabanına yazılmadan önce bu
fonksiyonla doğrulanmalıdır.
