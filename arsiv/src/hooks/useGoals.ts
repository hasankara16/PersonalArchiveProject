import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Goal } from "@/types/app";
import type { GoalFormData } from "@/lib/validations/goal";

// ===== Yıla Göre Hedef =====
export function useGoal(year: number) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["goal", year],
    queryFn: async (): Promise<Goal | null> => {
      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("year", year)
        .maybeSingle();

      if (error) throw error;
      return data as Goal | null;
    },
  });
}

// ===== Hedef Oluştur / Güncelle (Upsert) =====
export function useUpsertGoal() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (goal: GoalFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      // Check if goal exists for this year
      const { data: existing } = await supabase
        .from("goals")
        .select("id")
        .eq("year", goal.year)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("goals")
          .update({
            book_goal: goal.book_goal,
            movie_goal: goal.movie_goal,
            series_goal: goal.series_goal,
            anime_goal: goal.anime_goal,
            writing_goal: goal.writing_goal,
          })
          .eq("id", existing.id)
          .select()
          .single();

        if (error) throw error;
        return data as Goal;
      } else {
        const { data, error } = await supabase
          .from("goals")
          .insert({ ...goal, user_id: user.id })
          .select()
          .single();

        if (error) throw error;
        return data as Goal;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["goal", variables.year] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

// ===== Yıllık İlerleme Hesaplama =====
export interface GoalProgress {
  books: number;
  movies: number;
  series: number;
  anime: number;
  writings: number;
}

export function useGoalProgress(year: number) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["goal-progress", year],
    queryFn: async (): Promise<GoalProgress> => {
      const startDate = `${year}-01-01`;
      const endDate = `${year}-12-31`;

      // Kitaplar: okundu + finished_at o yil icinde
      const booksPromise = supabase
        .from("books")
        .select("id", { count: "exact", head: true })
        .eq("status", "okundu")
        .gte("finished_at", startDate)
        .lte("finished_at", endDate);

      // Filmler: izlendi + watched_at o yil icinde
      const moviesPromise = supabase
        .from("movies")
        .select("id", { count: "exact", head: true })
        .eq("status", "izlendi")
        .gte("watched_at", startDate)
        .lte("watched_at", endDate);

      // Diziler: izlendi + finished_at o yil icinde
      const seriesPromise = supabase
        .from("series")
        .select("id", { count: "exact", head: true })
        .eq("status", "izlendi")
        .gte("finished_at", startDate)
        .lte("finished_at", endDate);

      // Animeler: izlendi + finished_at o yil icinde
      const animePromise = supabase
        .from("anime")
        .select("id", { count: "exact", head: true })
        .eq("status", "izlendi")
        .gte("finished_at", startDate)
        .lte("finished_at", endDate);

      // Yazilar: yayinda + created_at o yil icinde
      const writingsPromise = supabase
        .from("writings")
        .select("id", { count: "exact", head: true })
        .eq("status", "yayinda")
        .gte("created_at", `${year}-01-01T00:00:00`)
        .lte("created_at", `${year}-12-31T23:59:59`);

      const [books, movies, series, anime, writings] = await Promise.all([
        booksPromise,
        moviesPromise,
        seriesPromise,
        animePromise,
        writingsPromise,
      ]);

      return {
        books: books.count ?? 0,
        movies: movies.count ?? 0,
        series: series.count ?? 0,
        anime: anime.count ?? 0,
        writings: writings.count ?? 0,
      };
    },
  });
}
