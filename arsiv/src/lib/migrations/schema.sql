-- ============================================================
-- Arkiv — Tam Şema Migrasyonu (idempotent)
-- ============================================================
-- Bu dosyayı Supabase SQL Editor'e yapıştırıp çalıştırabilirsin.
-- Var olan nesneleri bozmaz; eksik olanları oluşturur.
-- ============================================================

-- ============================================================
-- 1) Extension'lar
-- ============================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS moddatetime WITH SCHEMA extensions;

-- ============================================================
-- 2) Enum tipleri
-- ============================================================
DO $$ BEGIN
  CREATE TYPE book_status AS ENUM ('sirda', 'okunuyor', 'okundu');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE movie_status AS ENUM ('sirda', 'izlendi');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE series_status AS ENUM ('sirda', 'izleniyor', 'izlendi');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE writing_status AS ENUM ('taslak', 'yayinda');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE source_type AS ENUM ('kitap', 'film', 'dizi', 'anime');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 3) Ortak updated_at fonksiyonu
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 4) Tablolar
-- ============================================================

-- profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- books
CREATE TABLE IF NOT EXISTS public.books (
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

-- movies
CREATE TABLE IF NOT EXISTS public.movies (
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

-- series
CREATE TABLE IF NOT EXISTS public.series (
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

-- anime
CREATE TABLE IF NOT EXISTS public.anime (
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

-- writings
CREATE TABLE IF NOT EXISTS public.writings (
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

-- quotes
CREATE TABLE IF NOT EXISTS public.quotes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type   source_type NOT NULL,
  source_id     UUID NOT NULL,
  source_title  TEXT NOT NULL,
  content       TEXT NOT NULL,
  reference     TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- goals
CREATE TABLE IF NOT EXISTS public.goals (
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

-- collections
CREATE TABLE IF NOT EXISTS public.collections (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- collection_items
CREATE TABLE IF NOT EXISTS public.collection_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  item_type     TEXT NOT NULL CHECK (item_type IN ('kitap', 'film', 'dizi', 'anime', 'yazi')),
  item_id       UUID NOT NULL,
  added_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE (collection_id, item_type, item_id)
);

-- ============================================================
-- 5) updated_at trigger'ları
-- ============================================================
DO $$
DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY['books','movies','series','anime','writings','goals','collections']) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at ON public.%I', t);
    EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at()', t);
  END LOOP;
END $$;

-- ============================================================
-- 6) İndeksler
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_books_user_id ON public.books(user_id);
CREATE INDEX IF NOT EXISTS idx_movies_user_id ON public.movies(user_id);
CREATE INDEX IF NOT EXISTS idx_series_user_id ON public.series(user_id);
CREATE INDEX IF NOT EXISTS idx_anime_user_id ON public.anime(user_id);
CREATE INDEX IF NOT EXISTS idx_writings_user_id ON public.writings(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_user_id ON public.quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_source ON public.quotes(source_type, source_id);
CREATE INDEX IF NOT EXISTS idx_goals_user_year ON public.goals(user_id, year);
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON public.collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collection_items_collection_id ON public.collection_items(collection_id);
CREATE INDEX IF NOT EXISTS idx_collection_items_item ON public.collection_items(item_type, item_id);

-- ============================================================
-- 7) RLS
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anime ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.writings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;

-- RLS yardımcı fonksiyonu (tüm temel tablolar için 4 politika)
DO $$
DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY['books','movies','series','anime','writings','quotes','goals','collections']) LOOP
    EXECUTE format('DROP POLICY IF EXISTS "%1$s_select_own" ON public.%1$I', t);
    EXECUTE format('DROP POLICY IF EXISTS "%1$s_insert_own" ON public.%1$I', t);
    EXECUTE format('DROP POLICY IF EXISTS "%1$s_update_own" ON public.%1$I', t);
    EXECUTE format('DROP POLICY IF EXISTS "%1$s_delete_own" ON public.%1$I', t);

    EXECUTE format('CREATE POLICY "%1$s_select_own" ON public.%1$I FOR SELECT USING (auth.uid() = user_id)', t);
    EXECUTE format('CREATE POLICY "%1$s_insert_own" ON public.%1$I FOR INSERT WITH CHECK (auth.uid() = user_id)', t);
    EXECUTE format('CREATE POLICY "%1$s_update_own" ON public.%1$I FOR UPDATE USING (auth.uid() = user_id)', t);
    EXECUTE format('CREATE POLICY "%1$s_delete_own" ON public.%1$I FOR DELETE USING (auth.uid() = user_id)', t);
  END LOOP;
END $$;

-- profiles (özel: id = auth.uid())
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- collection_items (koleksiyona sahip olan kullanıcı)
DROP POLICY IF EXISTS "collection_items_select_own" ON public.collection_items;
DROP POLICY IF EXISTS "collection_items_insert_own" ON public.collection_items;
DROP POLICY IF EXISTS "collection_items_delete_own" ON public.collection_items;
CREATE POLICY "collection_items_select_own" ON public.collection_items FOR SELECT
  USING (collection_id IN (SELECT id FROM public.collections WHERE user_id = auth.uid()));
CREATE POLICY "collection_items_insert_own" ON public.collection_items FOR INSERT
  WITH CHECK (collection_id IN (SELECT id FROM public.collections WHERE user_id = auth.uid()));
CREATE POLICY "collection_items_delete_own" ON public.collection_items FOR DELETE
  USING (collection_id IN (SELECT id FROM public.collections WHERE user_id = auth.uid()));

-- ============================================================
-- 8) Profiles otomatik oluşturma trigger'ı
-- auth.users'a yeni kullanıcı eklendiğinde profiles'a satır ekler
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, NULL)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Mevcut kullanıcılar için eksik profilleri doldur (geriye dönük)
INSERT INTO public.profiles (id)
SELECT u.id FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL;
