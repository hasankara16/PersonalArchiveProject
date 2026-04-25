import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

export type TimelineCategory = "kitap" | "film" | "dizi" | "anime" | "yazi";

export interface TimelineItem {
  id: string;
  title: string;
  category: TimelineCategory;
  cover_url: string | null;
  date: string; // ISO date
  subtitle?: string; // yazar, yönetmen, stüdyo vs.
}

export interface TimelineMonth {
  month: number; // 1-12
  label: string;
  items: TimelineItem[];
}

const MONTH_LABELS = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

export function useTimeline(year: number, monthFilter: number | null) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["timeline", year, monthFilter],
    queryFn: async (): Promise<TimelineMonth[]> => {
      const startMonth = monthFilter ?? 1;
      const endMonth = monthFilter ?? 12;
      const start = `${year}-${String(startMonth).padStart(2, "0")}-01`;
      const end = `${year}-${String(endMonth).padStart(2, "0")}-31`;

      const [books, movies, series, anime, writings] = await Promise.all([
        // Kitaplar: okundu + finished_at
        supabase
          .from("books")
          .select("id, title, author, cover_url, finished_at")
          .eq("status", "okundu")
          .gte("finished_at", start)
          .lte("finished_at", end)
          .order("finished_at", { ascending: false }),

        // Filmler: izlendi + watched_at
        supabase
          .from("movies")
          .select("id, title, director, cover_url, watched_at")
          .eq("status", "izlendi")
          .gte("watched_at", start)
          .lte("watched_at", end)
          .order("watched_at", { ascending: false }),

        // Diziler: izlendi + finished_at
        supabase
          .from("series")
          .select("id, title, creator, cover_url, finished_at")
          .eq("status", "izlendi")
          .gte("finished_at", start)
          .lte("finished_at", end)
          .order("finished_at", { ascending: false }),

        // Animeler: izlendi + finished_at
        supabase
          .from("anime")
          .select("id, title, studio, cover_url, finished_at")
          .eq("status", "izlendi")
          .gte("finished_at", start)
          .lte("finished_at", end)
          .order("finished_at", { ascending: false }),

        // Yazılar: yayında + created_at
        supabase
          .from("writings")
          .select("id, title, category, cover_url, created_at")
          .eq("status", "yayinda")
          .gte("created_at", `${year}-${String(startMonth).padStart(2, "0")}-01T00:00:00`)
          .lte("created_at", `${year}-${String(endMonth).padStart(2, "0")}-31T23:59:59`)
          .order("created_at", { ascending: false }),
      ]);

      // Tüm içerikleri TimelineItem'a dönüştür
      const allItems: TimelineItem[] = [
        ...(books.data?.map((b) => ({
          id: b.id,
          title: b.title,
          category: "kitap" as const,
          cover_url: b.cover_url,
          date: b.finished_at,
          subtitle: b.author,
        })) ?? []),
        ...(movies.data?.map((m) => ({
          id: m.id,
          title: m.title,
          category: "film" as const,
          cover_url: m.cover_url,
          date: m.watched_at,
          subtitle: m.director,
        })) ?? []),
        ...(series.data?.map((s) => ({
          id: s.id,
          title: s.title,
          category: "dizi" as const,
          cover_url: s.cover_url,
          date: s.finished_at,
          subtitle: s.creator,
        })) ?? []),
        ...(anime.data?.map((a) => ({
          id: a.id,
          title: a.title,
          category: "anime" as const,
          cover_url: a.cover_url,
          date: a.finished_at,
          subtitle: a.studio,
        })) ?? []),
        ...(writings.data?.map((w) => ({
          id: w.id,
          title: w.title,
          category: "yazi" as const,
          cover_url: w.cover_url,
          date: w.created_at,
          subtitle: w.category,
        })) ?? []),
      ];

      // Aylara göre grupla
      const monthMap = new Map<number, TimelineItem[]>();

      allItems.forEach((item) => {
        const m = new Date(item.date).getMonth() + 1;
        if (!monthMap.has(m)) monthMap.set(m, []);
        monthMap.get(m)!.push(item);
      });

      // Her ay içindeki öğeleri tarihe göre sırala (yeniden eskiye)
      monthMap.forEach((items) => {
        items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });

      // Ayları ters kronolojik sırada döndür (en son ay önce)
      const months = Array.from(monthMap.entries())
        .sort(([a], [b]) => b - a)
        .map(([month, items]) => ({
          month,
          label: MONTH_LABELS[month - 1],
          items,
        }));

      return months;
    },
  });
}
