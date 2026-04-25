# DATABASE.md — Veritabanı Şeması

> Bu dosya: Supabase / PostgreSQL tablo tanımları, ilişkiler, enum tipleri ve RLS politikalarını kapsar.
> Bağlam: `ARCHITECTURE.md` → **`DATABASE.md`** → `FEATURES.md`

---

## Genel Prensipler

- Her tabloda `id` (UUID), `user_id` (UUID → auth.users) ve `created_at` / `updated_at` alanları bulunur.
- `user_id` her zaman `auth.uid()` ile eşleştirilir (RLS ile zorunlu kılınır).
- Kapak görselleri `cover_url TEXT` olarak saklanır (Storage kullanılmaz).
- Puanlar `NUMERIC(3,1)` — 0.0 ile 10.0 arası, 0.5 hassasiyetinde.
- Tarihler `DATE` tipinde, timestamp gerektiren alanlar `TIMESTAMPTZ`.

---

## Enum Tipleri

```sql
CREATE TYPE book_status AS ENUM ('sirda', 'okunuyor', 'okundu');
CREATE TYPE movie_status AS ENUM ('sirda', 'izlendi');
CREATE TYPE series_status AS ENUM ('sirda', 'izleniyor', 'izlendi');
CREATE TYPE writing_status AS ENUM ('taslak', 'yayinda');
CREATE TYPE source_type AS ENUM ('kitap', 'film', 'dizi', 'anime');
```

---

## Tablolar

### `profiles`
Kullanıcı profili — `auth.users` tablosuyla 1:1 ilişki.

```sql
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `books`

```sql
CREATE TABLE books (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  author          TEXT NOT NULL,
  cover_url       TEXT,
  genres          TEXT[],              -- Çoklu tür seçimi, array olarak
  page_count      INTEGER,
  current_page    INTEGER DEFAULT 0,
  rating          NUMERIC(3,1) CHECK (rating >= 0 AND rating <= 10),
  status          book_status NOT NULL DEFAULT 'sirda',
  started_at      DATE,
  finished_at     DATE,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

**İlişki:** `quotes.source_id` → `books.id` (kaynak_turu = 'kitap' olduğunda)

---

### `movies`

```sql
CREATE TABLE movies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  director        TEXT,
  cover_url       TEXT,
  genres          TEXT[],
  release_year    INTEGER,
  duration_min    INTEGER,
  watched_at      DATE,
  rating          NUMERIC(3,1) CHECK (rating >= 0 AND rating <= 10),
  status          movie_status NOT NULL DEFAULT 'sirda',
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `series`

```sql
CREATE TABLE series (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  creator           TEXT,              -- Senarist / Yönetmen
  cover_url         TEXT,
  genres            TEXT[],
  release_year      INTEGER,
  total_seasons     INTEGER,
  current_season    INTEGER DEFAULT 1,
  current_episode   INTEGER DEFAULT 1,
  status            series_status NOT NULL DEFAULT 'sirda',
  started_at        DATE,
  finished_at       DATE,
  rating            NUMERIC(3,1) CHECK (rating >= 0 AND rating <= 10),
  notes             TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `anime`

```sql
CREATE TABLE anime (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  studio            TEXT,              -- Stüdyo (dizi'deki creator yerine)
  cover_url         TEXT,
  genres            TEXT[],
  release_year      INTEGER,
  total_seasons     INTEGER,
  current_season    INTEGER DEFAULT 1,
  current_episode   INTEGER DEFAULT 1,
  status            series_status NOT NULL DEFAULT 'sirda',
  started_at        DATE,
  finished_at       DATE,
  rating            NUMERIC(3,1) CHECK (rating >= 0 AND rating <= 10),
  notes             TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `writings`

```sql
CREATE TABLE writings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  category    TEXT,
  cover_url   TEXT,
  content     TEXT NOT NULL,           -- Markdown içerik
  status      writing_status NOT NULL DEFAULT 'taslak',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `quotes`

```sql
CREATE TABLE quotes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type   source_type NOT NULL,
  source_id     UUID NOT NULL,         -- books/movies/series/anime tablosundaki id
  source_title  TEXT NOT NULL,         -- Kaynak adı (join gerekmesin diye denormalize)
  content       TEXT NOT NULL,
  reference     TEXT,                  -- Sayfa no / zaman damgası (opsiyonel)
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

> **Not:** `source_id` polimorfik bir referans olduğundan PostgreSQL'de doğrudan FK kurulamaz. `source_type` + `source_id` kombinasyonu uygulama katmanında doğrulanır.

---

### `goals`

```sql
CREATE TABLE goals (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year            INTEGER NOT NULL,
  book_goal       INTEGER DEFAULT 0,
  movie_goal      INTEGER DEFAULT 0,
  series_goal     INTEGER DEFAULT 0,
  anime_goal      INTEGER DEFAULT 0,
  writing_goal    INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, year)               -- Her kullanıcı için yılda tek hedef seti
);
```

---

## Trigger: `updated_at` Otomatik Güncelleme

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Her tablo için trigger:
CREATE TRIGGER set_updated_at
BEFORE UPDATE ON books
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- (movies, series, anime, writings, goals için de aynı şekilde)
```

---

## Row Level Security (RLS) Politikaları

Her tablo için aşağıdaki pattern uygulanır:

```sql
-- Örnek: books tablosu
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

-- Okuma: sadece kendi kayıtları
CREATE POLICY "books_select_own"
ON books FOR SELECT
USING (auth.uid() = user_id);

-- Ekleme: user_id'yi kendi id'si olarak zorla
CREATE POLICY "books_insert_own"
ON books FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Güncelleme: sadece kendi kayıtları
CREATE POLICY "books_update_own"
ON books FOR UPDATE
USING (auth.uid() = user_id);

-- Silme: sadece kendi kayıtları
CREATE POLICY "books_delete_own"
ON books FOR DELETE
USING (auth.uid() = user_id);
```

Aynı pattern `movies`, `series`, `anime`, `writings`, `quotes`, `goals` tablolarına uygulanır.

---

## İstatistik Sorguları (Örnek)

### Aylık Aktivite (Belirli Yıl)
```sql
-- Tamamlanan kitaplar ay bazında
SELECT
  EXTRACT(MONTH FROM finished_at) AS month,
  COUNT(*) AS count
FROM books
WHERE user_id = auth.uid()
  AND EXTRACT(YEAR FROM finished_at) = 2026
  AND status = 'okundu'
GROUP BY month
ORDER BY month;
```

### Tür Dağılımı
```sql
SELECT
  UNNEST(genres) AS genre,
  COUNT(*) AS count
FROM books
WHERE user_id = auth.uid()
GROUP BY genre
ORDER BY count DESC;
```

### Hedef İlerlemesi
```sql
-- 2026 kitap hedefi vs gerçekleşen
SELECT
  g.book_goal,
  COUNT(b.id) AS completed
FROM goals g
LEFT JOIN books b ON
  b.user_id = g.user_id
  AND b.status = 'okundu'
  AND EXTRACT(YEAR FROM b.finished_at) = 2026
WHERE g.user_id = auth.uid()
  AND g.year = 2026
GROUP BY g.book_goal;
```

---

## TypeScript Tip Üretimi

Supabase CLI ile otomatik tip üretimi:

```bash
npx supabase gen types typescript --project-id <proje-id> > src/types/database.ts
```

Bu komut `src/types/database.ts` dosyasını oluşturur ve tüm tablo/view/function tipleri buradan import edilir.
