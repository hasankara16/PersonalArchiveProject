import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Series } from "@/types/app";
import type { SeriesFormData } from "@/lib/validations/series";

export interface SeriesFilters {
  status?: string;
  genre?: string;
  ratingMin?: number;
  ratingMax?: number;
  search?: string;
}

export type SeriesSortField = "title" | "rating" | "release_year" | "created_at" | "updated_at";
export type SortDirection = "asc" | "desc";

export interface SeriesSort {
  field: SeriesSortField;
  direction: SortDirection;
}

interface SeriesResponse {
  data: Series[];
  count: number;
}

const PAGE_SIZE = 12;

export function useSeries(page: number, filters: SeriesFilters, sort: SeriesSort) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["series", page, filters, sort],
    queryFn: async (): Promise<SeriesResponse> => {
      let query = supabase.from("series").select("*", { count: "exact" });

      if (filters.status) query = query.eq("status", filters.status);
      if (filters.genre) query = query.contains("genres", [filters.genre]);
      if (filters.ratingMin !== undefined) query = query.gte("rating", filters.ratingMin);
      if (filters.ratingMax !== undefined) query = query.lte("rating", filters.ratingMax);
      if (filters.search) {
        query = query.or(
          `title.ilike.%${filters.search}%,creator.ilike.%${filters.search}%`
        );
      }

      query = query.order(sort.field, { ascending: sort.direction === "asc" });

      const from = (page - 1) * PAGE_SIZE;
      query = query.range(from, from + PAGE_SIZE - 1);

      const { data, count, error } = await query;
      if (error) throw error;

      return { data: (data as Series[]) ?? [], count: count ?? 0 };
    },
  });
}

export function useCreateSeries() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (series: SeriesFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("series")
        .insert({
          ...series,
          user_id: user.id,
          cover_url: series.cover_url || null,
          creator: series.creator || null,
          release_year: series.release_year ?? null,
          total_seasons: series.total_seasons ?? null,
          started_at: series.started_at || null,
          finished_at: series.finished_at || null,
          rating: series.rating ?? null,
          notes: series.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Series;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["series"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

export function useUpdateSeries() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...series }: SeriesFormData & { id: string }) => {
      const { data, error } = await supabase
        .from("series")
        .update({
          ...series,
          cover_url: series.cover_url || null,
          creator: series.creator || null,
          release_year: series.release_year ?? null,
          total_seasons: series.total_seasons ?? null,
          started_at: series.started_at || null,
          finished_at: series.finished_at || null,
          rating: series.rating ?? null,
          notes: series.notes || null,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Series;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["series"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

export function useSeriesOne(id: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["series-one", id],
    queryFn: async (): Promise<Series> => {
      const { data, error } = await supabase
        .from("series")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Series;
    },
    enabled: !!id,
  });
}

export function useDeleteSeries() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("series").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["series"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}
