import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Anime } from "@/types/app";
import type { AnimeFormData } from "@/lib/validations/anime";

export interface AnimeFilters {
  status?: string;
  genre?: string;
  ratingMin?: number;
  ratingMax?: number;
  search?: string;
}

export type AnimeSortField = "title" | "rating" | "release_year" | "created_at" | "updated_at";
export type SortDirection = "asc" | "desc";

export interface AnimeSort {
  field: AnimeSortField;
  direction: SortDirection;
}

interface AnimeResponse {
  data: Anime[];
  count: number;
}

const PAGE_SIZE = 12;

export function useAnime(page: number, filters: AnimeFilters, sort: AnimeSort) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["anime", page, filters, sort],
    queryFn: async (): Promise<AnimeResponse> => {
      let query = supabase.from("anime").select("*", { count: "exact" });

      if (filters.status) query = query.eq("status", filters.status);
      if (filters.genre) query = query.contains("genres", [filters.genre]);
      if (filters.ratingMin !== undefined) query = query.gte("rating", filters.ratingMin);
      if (filters.ratingMax !== undefined) query = query.lte("rating", filters.ratingMax);
      if (filters.search) {
        query = query.or(
          `title.ilike.%${filters.search}%,studio.ilike.%${filters.search}%`
        );
      }

      query = query.order(sort.field, { ascending: sort.direction === "asc" });

      const from = (page - 1) * PAGE_SIZE;
      query = query.range(from, from + PAGE_SIZE - 1);

      const { data, count, error } = await query;
      if (error) throw error;

      return { data: (data as Anime[]) ?? [], count: count ?? 0 };
    },
  });
}

export function useCreateAnime() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (anime: AnimeFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("anime")
        .insert({
          ...anime,
          user_id: user.id,
          cover_url: anime.cover_url || null,
          studio: anime.studio || null,
          release_year: anime.release_year ?? null,
          total_seasons: anime.total_seasons ?? null,
          started_at: anime.started_at || null,
          finished_at: anime.finished_at || null,
          rating: anime.rating ?? null,
          notes: anime.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Anime;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

export function useUpdateAnime() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...anime }: AnimeFormData & { id: string }) => {
      const { data, error } = await supabase
        .from("anime")
        .update({
          ...anime,
          cover_url: anime.cover_url || null,
          studio: anime.studio || null,
          release_year: anime.release_year ?? null,
          total_seasons: anime.total_seasons ?? null,
          started_at: anime.started_at || null,
          finished_at: anime.finished_at || null,
          rating: anime.rating ?? null,
          notes: anime.notes || null,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Anime;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

export function useAnimeOne(id: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["anime-one", id],
    queryFn: async (): Promise<Anime> => {
      const { data, error } = await supabase
        .from("anime")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Anime;
    },
    enabled: !!id,
  });
}

export function useDeleteAnime() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("anime").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}
