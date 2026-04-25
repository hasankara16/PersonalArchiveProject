import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Movie } from "@/types/app";
import type { MovieFormData } from "@/lib/validations/movie";

export interface MovieFilters {
  status?: string;
  genre?: string;
  director?: string;
  ratingMin?: number;
  ratingMax?: number;
  search?: string;
}

export type MovieSortField = "title" | "rating" | "release_year" | "created_at" | "watched_at";
export type SortDirection = "asc" | "desc";

export interface MovieSort {
  field: MovieSortField;
  direction: SortDirection;
}

interface MoviesResponse {
  data: Movie[];
  count: number;
}

const PAGE_SIZE = 12;

export function useMovies(page: number, filters: MovieFilters, sort: MovieSort) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["movies", page, filters, sort],
    queryFn: async (): Promise<MoviesResponse> => {
      let query = supabase.from("movies").select("*", { count: "exact" });

      if (filters.status) query = query.eq("status", filters.status);
      if (filters.genre) query = query.contains("genres", [filters.genre]);
      if (filters.director) query = query.ilike("director", `%${filters.director}%`);
      if (filters.ratingMin !== undefined) query = query.gte("rating", filters.ratingMin);
      if (filters.ratingMax !== undefined) query = query.lte("rating", filters.ratingMax);
      if (filters.search) {
        query = query.or(
          `title.ilike.%${filters.search}%,director.ilike.%${filters.search}%`
        );
      }

      query = query.order(sort.field, { ascending: sort.direction === "asc" });

      const from = (page - 1) * PAGE_SIZE;
      query = query.range(from, from + PAGE_SIZE - 1);

      const { data, count, error } = await query;
      if (error) throw error;

      return { data: (data as Movie[]) ?? [], count: count ?? 0 };
    },
  });
}

export function useCreateMovie() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (movie: MovieFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("movies")
        .insert({
          ...movie,
          user_id: user.id,
          cover_url: movie.cover_url || null,
          director: movie.director || null,
          release_year: movie.release_year ?? null,
          duration_min: movie.duration_min ?? null,
          watched_at: movie.watched_at || null,
          rating: movie.rating ?? null,
          notes: movie.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Movie;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

export function useUpdateMovie() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...movie }: MovieFormData & { id: string }) => {
      const { data, error } = await supabase
        .from("movies")
        .update({
          ...movie,
          cover_url: movie.cover_url || null,
          director: movie.director || null,
          release_year: movie.release_year ?? null,
          duration_min: movie.duration_min ?? null,
          watched_at: movie.watched_at || null,
          rating: movie.rating ?? null,
          notes: movie.notes || null,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Movie;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
      queryClient.invalidateQueries({ queryKey: ["movie", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

export function useDeleteMovie() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("movies").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

export function useMovie(id: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["movie", id],
    queryFn: async (): Promise<Movie> => {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Movie;
    },
    enabled: !!id,
  });
}

export function useMovieDirectors() {
  const supabase = createClient();

  return useQuery({
    queryKey: ["movie-directors"],
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase
        .from("movies")
        .select("director")
        .not("director", "is", null)
        .order("director");

      if (error) throw error;
      return Array.from(new Set((data ?? []).map((d) => d.director).filter(Boolean) as string[]));
    },
  });
}
