import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Quote, SourceType } from "@/types/app";

interface DashboardStats {
  totalBooks: number;
  totalMovies: number;
  totalSeries: number;
  totalAnime: number;
  totalWritings: number;
}

interface RecentItem {
  id: string;
  title: string;
  type: "kitap" | "film" | "dizi" | "anime" | "yazi";
  created_at: string;
  cover_url: string | null;
}

interface ActiveItem {
  id: string;
  title: string;
  type: "kitap" | "dizi" | "anime";
  cover_url: string | null;
  progress?: string;
}

export function useDashboardStats(year: number) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["dashboard-stats", year],
    queryFn: async (): Promise<DashboardStats> => {
      const startOfYear = `${year}-01-01`;
      const endOfYear = `${year}-12-31`;

      const [books, movies, series, anime, writings] = await Promise.all([
        supabase
          .from("books")
          .select("id", { count: "exact", head: true })
          .gte("created_at", startOfYear)
          .lte("created_at", endOfYear),
        supabase
          .from("movies")
          .select("id", { count: "exact", head: true })
          .gte("created_at", startOfYear)
          .lte("created_at", endOfYear),
        supabase
          .from("series")
          .select("id", { count: "exact", head: true })
          .gte("created_at", startOfYear)
          .lte("created_at", endOfYear),
        supabase
          .from("anime")
          .select("id", { count: "exact", head: true })
          .gte("created_at", startOfYear)
          .lte("created_at", endOfYear),
        supabase
          .from("writings")
          .select("id", { count: "exact", head: true })
          .gte("created_at", startOfYear)
          .lte("created_at", endOfYear),
      ]);

      return {
        totalBooks: books.count ?? 0,
        totalMovies: movies.count ?? 0,
        totalSeries: series.count ?? 0,
        totalAnime: anime.count ?? 0,
        totalWritings: writings.count ?? 0,
      };
    },
  });
}

export function useRecentItems() {
  const supabase = createClient();

  return useQuery({
    queryKey: ["recent-items"],
    queryFn: async (): Promise<RecentItem[]> => {
      const [books, movies, series, anime, writings] = await Promise.all([
        supabase
          .from("books")
          .select("id, title, created_at, cover_url")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("movies")
          .select("id, title, created_at, cover_url")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("series")
          .select("id, title, created_at, cover_url")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("anime")
          .select("id, title, created_at, cover_url")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("writings")
          .select("id, title, created_at, cover_url")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const items: RecentItem[] = [
        ...(books.data?.map((b) => ({ ...b, type: "kitap" as const })) ?? []),
        ...(movies.data?.map((m) => ({ ...m, type: "film" as const })) ?? []),
        ...(series.data?.map((s) => ({ ...s, type: "dizi" as const })) ?? []),
        ...(anime.data?.map((a) => ({ ...a, type: "anime" as const })) ?? []),
        ...(writings.data?.map((w) => ({ ...w, type: "yazi" as const })) ?? []),
      ];

      return items
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);
    },
  });
}

// Rastgele bir alıntı + kaynak kapak URL'si (dashboard spotlight)
export function useSpotlightQuote() {
  const supabase = createClient();

  const tableMap: Record<SourceType, string> = {
    kitap: "books", film: "movies", dizi: "series", anime: "anime",
  };

  return useQuery({
    queryKey: ["spotlight-quote"],
    queryFn: async (): Promise<{ quote: Quote; coverUrl: string | null } | null> => {
      const { count } = await supabase
        .from("quotes")
        .select("id", { count: "exact", head: true });

      if (!count || count === 0) return null;
      const offset = Math.floor(Math.random() * count);

      const { data, error } = await supabase
        .from("quotes")
        .select("*")
        .range(offset, offset)
        .limit(1);

      if (error || !data || data.length === 0) return null;
      const quote = data[0] as Quote;

      const { data: src } = await supabase
        .from(tableMap[quote.source_type])
        .select("cover_url")
        .eq("id", quote.source_id)
        .maybeSingle();

      return {
        quote,
        coverUrl: (src as { cover_url: string | null } | null)?.cover_url ?? null,
      };
    },
    staleTime: 60_000,
  });
}

export function useCurrentUserEmail() {
  const supabase = createClient();
  return useQuery({
    queryKey: ["current-user-email"],
    queryFn: async (): Promise<string | null> => {
      const { data: { user } } = await supabase.auth.getUser();
      return user?.email ?? null;
    },
    staleTime: 5 * 60_000,
  });
}

export function useActiveItems() {
  const supabase = createClient();

  return useQuery({
    queryKey: ["active-items"],
    queryFn: async (): Promise<ActiveItem[]> => {
      const [books, series, anime] = await Promise.all([
        supabase
          .from("books")
          .select("id, title, cover_url, current_page, page_count")
          .eq("status", "okunuyor"),
        supabase
          .from("series")
          .select("id, title, cover_url, current_season, current_episode")
          .eq("status", "izleniyor"),
        supabase
          .from("anime")
          .select("id, title, cover_url, current_season, current_episode")
          .eq("status", "izleniyor"),
      ]);

      const items: ActiveItem[] = [
        ...(books.data?.map((b) => ({
          id: b.id,
          title: b.title,
          type: "kitap" as const,
          cover_url: b.cover_url,
          progress: b.page_count
            ? `${b.current_page}/${b.page_count} sayfa`
            : `${b.current_page} sayfa`,
        })) ?? []),
        ...(series.data?.map((s) => ({
          id: s.id,
          title: s.title,
          type: "dizi" as const,
          cover_url: s.cover_url,
          progress: `S${s.current_season} B${s.current_episode}`,
        })) ?? []),
        ...(anime.data?.map((a) => ({
          id: a.id,
          title: a.title,
          type: "anime" as const,
          cover_url: a.cover_url,
          progress: `S${a.current_season} B${a.current_episode}`,
        })) ?? []),
      ];

      return items;
    },
  });
}
