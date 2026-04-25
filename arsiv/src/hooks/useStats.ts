import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

// ===== Aylık Aktivite (Yığılmış Çubuk Grafik) =====
export interface MonthlyActivity {
  month: number;
  books: number;
  movies: number;
  series: number;
  anime: number;
  writings: number;
}

export function useMonthlyActivity(year: number) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["stats-monthly-activity", year],
    queryFn: async (): Promise<MonthlyActivity[]> => {
      const start = `${year}-01-01`;
      const end = `${year}-12-31`;

      const [books, movies, series, anime, writings] = await Promise.all([
        supabase
          .from("books")
          .select("finished_at")
          .eq("status", "okundu")
          .gte("finished_at", start)
          .lte("finished_at", end),
        supabase
          .from("movies")
          .select("watched_at")
          .eq("status", "izlendi")
          .gte("watched_at", start)
          .lte("watched_at", end),
        supabase
          .from("series")
          .select("finished_at")
          .eq("status", "izlendi")
          .gte("finished_at", start)
          .lte("finished_at", end),
        supabase
          .from("anime")
          .select("finished_at")
          .eq("status", "izlendi")
          .gte("finished_at", start)
          .lte("finished_at", end),
        supabase
          .from("writings")
          .select("created_at")
          .eq("status", "yayinda")
          .gte("created_at", `${year}-01-01T00:00:00`)
          .lte("created_at", `${year}-12-31T23:59:59`),
      ]);

      // 12 ay için boş dizi
      const result: MonthlyActivity[] = Array.from({ length: 12 }, (_, i) => ({
        month: i + 1,
        books: 0,
        movies: 0,
        series: 0,
        anime: 0,
        writings: 0,
      }));

      books.data?.forEach((b) => {
        const m = new Date(b.finished_at).getMonth();
        result[m].books++;
      });
      movies.data?.forEach((m) => {
        const mo = new Date(m.watched_at).getMonth();
        result[mo].movies++;
      });
      series.data?.forEach((s) => {
        const m = new Date(s.finished_at).getMonth();
        result[m].series++;
      });
      anime.data?.forEach((a) => {
        const m = new Date(a.finished_at).getMonth();
        result[m].anime++;
      });
      writings.data?.forEach((w) => {
        const m = new Date(w.created_at).getMonth();
        result[m].writings++;
      });

      return result;
    },
  });
}

// ===== Tür Dağılımı (Pasta Grafik) =====
export interface GenreCount {
  genre: string;
  count: number;
}

export function useGenreDistribution(
  year: number,
  table: "books" | "movies" | "series" | "anime"
) {
  const supabase = createClient();

  // Tamamlanma tarih alanı tabloya göre değişir
  const dateField =
    table === "movies" ? "watched_at" : table === "books" ? "finished_at" : "finished_at";
  const doneStatus = table === "books" ? "okundu" : "izlendi";

  return useQuery({
    queryKey: ["stats-genre-distribution", year, table],
    queryFn: async (): Promise<GenreCount[]> => {
      const { data } = await supabase
        .from(table)
        .select("genres")
        .eq("status", doneStatus)
        .gte(dateField, `${year}-01-01`)
        .lte(dateField, `${year}-12-31`);

      const map = new Map<string, number>();
      data?.forEach((item) => {
        const genres = item.genres as string[] | null;
        genres?.forEach((g) => {
          map.set(g, (map.get(g) ?? 0) + 1);
        });
      });

      return Array.from(map.entries())
        .map(([genre, count]) => ({ genre, count }))
        .sort((a, b) => b.count - a.count);
    },
  });
}

// ===== Puan Dağılımı (Histogram) =====
export interface RatingBucket {
  range: string;
  count: number;
}

export function useRatingDistribution(
  year: number,
  table: "books" | "movies" | "series" | "anime"
) {
  const supabase = createClient();

  const dateField =
    table === "movies" ? "watched_at" : table === "books" ? "finished_at" : "finished_at";
  const doneStatus = table === "books" ? "okundu" : "izlendi";

  return useQuery({
    queryKey: ["stats-rating-distribution", year, table],
    queryFn: async (): Promise<RatingBucket[]> => {
      const { data } = await supabase
        .from(table)
        .select("rating")
        .eq("status", doneStatus)
        .not("rating", "is", null)
        .gte(dateField, `${year}-01-01`)
        .lte(dateField, `${year}-12-31`);

      // 0-2, 2-4, 4-6, 6-8, 8-10 aralıkları
      const buckets: RatingBucket[] = [
        { range: "0-2", count: 0 },
        { range: "2-4", count: 0 },
        { range: "4-6", count: 0 },
        { range: "6-8", count: 0 },
        { range: "8-10", count: 0 },
      ];

      data?.forEach((item) => {
        const r = Number(item.rating);
        if (r < 2) buckets[0].count++;
        else if (r < 4) buckets[1].count++;
        else if (r < 6) buckets[2].count++;
        else if (r < 8) buckets[3].count++;
        else buckets[4].count++;
      });

      return buckets;
    },
  });
}

// ===== Yıllara Göre Toplam (Çizgi Grafik) =====
export interface YearlyTotal {
  year: number;
  books: number;
  movies: number;
  series: number;
  anime: number;
  writings: number;
}

export function useYearlyTotals() {
  const supabase = createClient();
  const currentYear = new Date().getFullYear();
  const startYear = 2025; // seed data 2025'ten başlıyor

  return useQuery({
    queryKey: ["stats-yearly-totals"],
    queryFn: async (): Promise<YearlyTotal[]> => {
      const years = Array.from(
        { length: currentYear - startYear + 1 },
        (_, i) => startYear + i
      );

      const results: YearlyTotal[] = [];

      for (const y of years) {
        const start = `${y}-01-01`;
        const end = `${y}-12-31`;

        const [books, movies, series, anime, writings] = await Promise.all([
          supabase
            .from("books")
            .select("id", { count: "exact", head: true })
            .eq("status", "okundu")
            .gte("finished_at", start)
            .lte("finished_at", end),
          supabase
            .from("movies")
            .select("id", { count: "exact", head: true })
            .eq("status", "izlendi")
            .gte("watched_at", start)
            .lte("watched_at", end),
          supabase
            .from("series")
            .select("id", { count: "exact", head: true })
            .eq("status", "izlendi")
            .gte("finished_at", start)
            .lte("finished_at", end),
          supabase
            .from("anime")
            .select("id", { count: "exact", head: true })
            .eq("status", "izlendi")
            .gte("finished_at", start)
            .lte("finished_at", end),
          supabase
            .from("writings")
            .select("id", { count: "exact", head: true })
            .eq("status", "yayinda")
            .gte("created_at", `${y}-01-01T00:00:00`)
            .lte("created_at", `${y}-12-31T23:59:59`),
        ]);

        results.push({
          year: y,
          books: books.count ?? 0,
          movies: movies.count ?? 0,
          series: series.count ?? 0,
          anime: anime.count ?? 0,
          writings: writings.count ?? 0,
        });
      }

      return results;
    },
    staleTime: 5 * 60 * 1000, // 5 dakika cache
  });
}

// ===== Genel Özet İstatistikleri =====
export interface StatsSummary {
  totalCompleted: number;
  avgBookRating: number | null;
  avgMovieRating: number | null;
  mostActiveMonth: number | null; // 1-12
  topGenre: string | null;
}

export function useStatsSummary(year: number) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["stats-summary", year],
    queryFn: async (): Promise<StatsSummary> => {
      const start = `${year}-01-01`;
      const end = `${year}-12-31`;

      const [books, movies, bookRatings, movieRatings] = await Promise.all([
        supabase
          .from("books")
          .select("finished_at, genres")
          .eq("status", "okundu")
          .gte("finished_at", start)
          .lte("finished_at", end),
        supabase
          .from("movies")
          .select("watched_at")
          .eq("status", "izlendi")
          .gte("watched_at", start)
          .lte("watched_at", end),
        supabase
          .from("books")
          .select("rating")
          .eq("status", "okundu")
          .not("rating", "is", null)
          .gte("finished_at", start)
          .lte("finished_at", end),
        supabase
          .from("movies")
          .select("rating")
          .eq("status", "izlendi")
          .not("rating", "is", null)
          .gte("watched_at", start)
          .lte("watched_at", end),
      ]);

      const totalCompleted = (books.data?.length ?? 0) + (movies.data?.length ?? 0);

      // Ortalama puanlar
      const bookRatingValues = bookRatings.data?.map((b) => Number(b.rating)) ?? [];
      const movieRatingValues = movieRatings.data?.map((m) => Number(m.rating)) ?? [];

      const avgBookRating =
        bookRatingValues.length > 0
          ? Math.round((bookRatingValues.reduce((a, b) => a + b, 0) / bookRatingValues.length) * 10) / 10
          : null;

      const avgMovieRating =
        movieRatingValues.length > 0
          ? Math.round((movieRatingValues.reduce((a, b) => a + b, 0) / movieRatingValues.length) * 10) / 10
          : null;

      // En aktif ay
      const monthCounts = new Array(12).fill(0);
      books.data?.forEach((b) => {
        monthCounts[new Date(b.finished_at).getMonth()]++;
      });
      movies.data?.forEach((m) => {
        monthCounts[new Date(m.watched_at).getMonth()]++;
      });
      const maxCount = Math.max(...monthCounts);
      const mostActiveMonth = maxCount > 0 ? monthCounts.indexOf(maxCount) + 1 : null;

      // En popüler tür
      const genreMap = new Map<string, number>();
      books.data?.forEach((b) => {
        (b.genres as string[] | null)?.forEach((g) => {
          genreMap.set(g, (genreMap.get(g) ?? 0) + 1);
        });
      });
      let topGenre: string | null = null;
      let topGenreCount = 0;
      genreMap.forEach((count, genre) => {
        if (count > topGenreCount) {
          topGenreCount = count;
          topGenre = genre;
        }
      });

      return { totalCompleted, avgBookRating, avgMovieRating, mostActiveMonth, topGenre };
    },
  });
}
