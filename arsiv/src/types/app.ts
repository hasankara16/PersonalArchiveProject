// ===== Enum Tipleri =====
export type BookStatus = "sirda" | "okunuyor" | "okundu";
export type MovieStatus = "sirda" | "izlendi";
export type SeriesStatus = "sirda" | "izleniyor" | "izlendi";
export type WritingStatus = "taslak" | "yayinda";
export type SourceType = "kitap" | "film" | "dizi" | "anime";

// ===== Tablo Tipleri =====
export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  cover_url: string | null;
  genres: string[];
  page_count: number | null;
  current_page: number;
  rating: number | null;
  status: BookStatus;
  started_at: string | null;
  finished_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Movie {
  id: string;
  user_id: string;
  title: string;
  director: string | null;
  cover_url: string | null;
  genres: string[];
  release_year: number | null;
  duration_min: number | null;
  watched_at: string | null;
  rating: number | null;
  status: MovieStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Series {
  id: string;
  user_id: string;
  title: string;
  creator: string | null;
  cover_url: string | null;
  genres: string[];
  release_year: number | null;
  total_seasons: number | null;
  current_season: number;
  current_episode: number;
  episodes_per_season: number | null;
  status: SeriesStatus;
  started_at: string | null;
  finished_at: string | null;
  rating: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Anime {
  id: string;
  user_id: string;
  title: string;
  studio: string | null;
  cover_url: string | null;
  genres: string[];
  release_year: number | null;
  total_seasons: number | null;
  current_season: number;
  current_episode: number;
  episodes_per_season: number | null;
  status: SeriesStatus;
  started_at: string | null;
  finished_at: string | null;
  rating: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Writing {
  id: string;
  user_id: string;
  title: string;
  category: string | null;
  cover_url: string | null;
  content: string;
  status: WritingStatus;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  user_id: string;
  source_type: SourceType;
  source_id: string;
  source_title: string;
  content: string;
  reference: string | null;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  year: number;
  book_goal: number;
  movie_goal: number;
  series_goal: number;
  anime_goal: number;
  writing_goal: number;
  created_at: string;
  updated_at: string;
}

export type CollectionItemType = "kitap" | "film" | "dizi" | "anime" | "yazi";

export interface Collection {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface CollectionItem {
  id: string;
  collection_id: string;
  item_type: CollectionItemType;
  item_id: string;
  added_at: string;
}

export interface CollectionWithCounts extends Collection {
  item_counts: Record<CollectionItemType, number>;
  cover_urls: string[];
}

export interface Profile {
  id: string;
  username: string | null;
  created_at: string;
}

// ===== Tur Listeleri =====
export const BOOK_GENRES = [
  "Roman", "Bilim Kurgu", "Fantastik", "Tarih", "Biyografi",
  "Kişisel Gelişim", "Felsefe", "Psikoloji", "Polisiye", "Korku",
  "Distopya", "Klasik Edebiyat", "Şiir", "Deneme", "Bilim",
  "Ekonomi", "Seyahat", "Diğer",
] as const;

export const MOVIE_GENRES = [
  "Aksiyon", "Macera", "Animasyon", "Biyografi", "Belgesel",
  "Dram", "Fantastik", "Gerilim", "Komedi", "Korku",
  "Müzikal", "Polisiye", "Romantik", "Bilim Kurgu", "Spor",
  "Savaş", "Western", "Suç", "Tarih", "Aile", "Diğer",
] as const;

export const SERIES_GENRES = [
  "Aksiyon", "Dram", "Komedi", "Gerilim", "Korku",
  "Polisiye", "Bilim Kurgu", "Fantastik", "Romantik", "Animasyon",
  "Belgesel", "Suç", "Tarih", "Aile", "Gençlik", "Diğer",
] as const;

export const ANIME_GENRES = [
  "Shonen", "Shojo", "Seinen", "Josei", "Isekai",
  "Mecha", "Slice of Life", "Aksiyon", "Fantastik", "Romantik",
  "Korku", "Psikolojik", "Spor", "Müzik", "Tarih",
  "Komedi", "Bilim Kurgu", "Diğer",
] as const;

export const WRITING_CATEGORIES = [
  "Kişisel", "Film & Dizi", "Kitap", "Müzik", "Teknoloji",
  "Felsefe", "Seyahat", "Gezi", "Günlük", "Diğer",
] as const;
