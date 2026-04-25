-- =============================================
-- 1. ENUM TİPLERİ
-- =============================================

DO $$ BEGIN
  CREATE TYPE book_status AS ENUM ('sirda', 'okunuyor', 'okundu');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE movie_status AS ENUM ('sirda', 'izlendi');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE series_status AS ENUM ('sirda', 'izleniyor', 'izlendi');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE writing_status AS ENUM ('taslak', 'yayinda');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE source_type AS ENUM ('kitap', 'film', 'dizi', 'anime');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================
-- 2. TABLOLAR
-- =============================================

-- Profiller
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Kitaplar
CREATE TABLE IF NOT EXISTS books (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  author          TEXT NOT NULL,
  cover_url       TEXT,
  genres          TEXT[],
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

-- Filmler
CREATE TABLE IF NOT EXISTS movies (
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

-- Diziler
CREATE TABLE IF NOT EXISTS series (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  creator           TEXT,
  cover_url         TEXT,
  genres            TEXT[],
  release_year      INTEGER,
  total_seasons     INTEGER,
  current_season    INTEGER DEFAULT 1,
  current_episode   INTEGER DEFAULT 1,
  episodes_per_season INTEGER,
  status            series_status NOT NULL DEFAULT 'sirda',
  started_at        DATE,
  finished_at       DATE,
  rating            NUMERIC(3,1) CHECK (rating >= 0 AND rating <= 10),
  notes             TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Animeler
CREATE TABLE IF NOT EXISTS anime (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  studio            TEXT,
  cover_url         TEXT,
  genres            TEXT[],
  release_year      INTEGER,
  total_seasons     INTEGER,
  current_season    INTEGER DEFAULT 1,
  current_episode   INTEGER DEFAULT 1,
  episodes_per_season INTEGER,
  status            series_status NOT NULL DEFAULT 'sirda',
  started_at        DATE,
  finished_at       DATE,
  rating            NUMERIC(3,1) CHECK (rating >= 0 AND rating <= 10),
  notes             TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Yazılar
CREATE TABLE IF NOT EXISTS writings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  category    TEXT,
  cover_url   TEXT,
  content     TEXT NOT NULL,
  status      writing_status NOT NULL DEFAULT 'taslak',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Alıntılar
CREATE TABLE IF NOT EXISTS quotes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type   source_type NOT NULL,
  source_id     UUID NOT NULL,
  source_title  TEXT NOT NULL,
  content       TEXT NOT NULL,
  reference     TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Hedefler
CREATE TABLE IF NOT EXISTS goals (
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
  UNIQUE(user_id, year)
);

-- =============================================
-- 3. TRIGGER: updated_at OTOMATİK GÜNCELLEME
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON books;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON books FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON movies;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON movies FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON series;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON series FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON anime;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON anime FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON writings;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON writings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON goals;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON goals FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =============================================

-- profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- books
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "books_select_own" ON books;
CREATE POLICY "books_select_own" ON books FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "books_insert_own" ON books;
CREATE POLICY "books_insert_own" ON books FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "books_update_own" ON books;
CREATE POLICY "books_update_own" ON books FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "books_delete_own" ON books;
CREATE POLICY "books_delete_own" ON books FOR DELETE USING (auth.uid() = user_id);

-- movies
ALTER TABLE movies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "movies_select_own" ON movies;
CREATE POLICY "movies_select_own" ON movies FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "movies_insert_own" ON movies;
CREATE POLICY "movies_insert_own" ON movies FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "movies_update_own" ON movies;
CREATE POLICY "movies_update_own" ON movies FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "movies_delete_own" ON movies;
CREATE POLICY "movies_delete_own" ON movies FOR DELETE USING (auth.uid() = user_id);

-- series
ALTER TABLE series ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "series_select_own" ON series;
CREATE POLICY "series_select_own" ON series FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "series_insert_own" ON series;
CREATE POLICY "series_insert_own" ON series FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "series_update_own" ON series;
CREATE POLICY "series_update_own" ON series FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "series_delete_own" ON series;
CREATE POLICY "series_delete_own" ON series FOR DELETE USING (auth.uid() = user_id);

-- anime
ALTER TABLE anime ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anime_select_own" ON anime;
CREATE POLICY "anime_select_own" ON anime FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "anime_insert_own" ON anime;
CREATE POLICY "anime_insert_own" ON anime FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "anime_update_own" ON anime;
CREATE POLICY "anime_update_own" ON anime FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "anime_delete_own" ON anime;
CREATE POLICY "anime_delete_own" ON anime FOR DELETE USING (auth.uid() = user_id);

-- writings
ALTER TABLE writings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "writings_select_own" ON writings;
CREATE POLICY "writings_select_own" ON writings FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "writings_insert_own" ON writings;
CREATE POLICY "writings_insert_own" ON writings FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "writings_update_own" ON writings;
CREATE POLICY "writings_update_own" ON writings FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "writings_delete_own" ON writings;
CREATE POLICY "writings_delete_own" ON writings FOR DELETE USING (auth.uid() = user_id);

-- quotes
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "quotes_select_own" ON quotes;
CREATE POLICY "quotes_select_own" ON quotes FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "quotes_insert_own" ON quotes;
CREATE POLICY "quotes_insert_own" ON quotes FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "quotes_update_own" ON quotes;
CREATE POLICY "quotes_update_own" ON quotes FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "quotes_delete_own" ON quotes;
CREATE POLICY "quotes_delete_own" ON quotes FOR DELETE USING (auth.uid() = user_id);

-- goals
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "goals_select_own" ON goals;
CREATE POLICY "goals_select_own" ON goals FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "goals_insert_own" ON goals;
CREATE POLICY "goals_insert_own" ON goals FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "goals_update_own" ON goals;
CREATE POLICY "goals_update_own" ON goals FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "goals_delete_own" ON goals;
CREATE POLICY "goals_delete_own" ON goals FOR DELETE USING (auth.uid() = user_id);

-- ===== Migrations (idempotent) =====
ALTER TABLE series ADD COLUMN IF NOT EXISTS episodes_per_season INTEGER;
ALTER TABLE anime  ADD COLUMN IF NOT EXISTS episodes_per_season INTEGER;
