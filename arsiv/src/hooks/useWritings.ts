import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Writing } from "@/types/app";
import type { WritingFormData } from "@/lib/validations/writing";

// ===== Filtre & Sıralama Tipleri =====
export interface WritingFilters {
  status?: string;
  category?: string;
  search?: string;
}

export type WritingSortField =
  | "title"
  | "created_at"
  | "updated_at";
export type SortDirection = "asc" | "desc";

export interface WritingSort {
  field: WritingSortField;
  direction: SortDirection;
}

interface WritingsResponse {
  data: Writing[];
  count: number;
}

const PAGE_SIZE = 12;

// ===== Yazı Listesi =====
export function useWritings(
  page: number,
  filters: WritingFilters,
  sort: WritingSort
) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["writings", page, filters, sort],
    queryFn: async (): Promise<WritingsResponse> => {
      let query = supabase
        .from("writings")
        .select("*", { count: "exact" });

      // Filtreler
      if (filters.status) {
        query = query.eq("status", filters.status);
      }
      if (filters.category) {
        query = query.eq("category", filters.category);
      }
      if (filters.search) {
        query = query.ilike("title", `%${filters.search}%`);
      }

      // Sıralama
      query = query.order(sort.field, { ascending: sort.direction === "asc" });

      // Pagination
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      query = query.range(from, to);

      const { data, count, error } = await query;

      if (error) throw error;

      return {
        data: (data as Writing[]) ?? [],
        count: count ?? 0,
      };
    },
  });
}

// ===== Tek Yazı =====
export function useWriting(id: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["writing", id],
    queryFn: async (): Promise<Writing> => {
      const { data, error } = await supabase
        .from("writings")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Writing;
    },
    enabled: !!id,
  });
}

// ===== Yazı Ekle =====
export function useCreateWriting() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (writing: WritingFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("writings")
        .insert({
          ...writing,
          user_id: user.id,
          cover_url: writing.cover_url || null,
          category: writing.category || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Writing;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["writings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

// ===== Yazı Güncelle =====
export function useUpdateWriting() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...writing }: WritingFormData & { id: string }) => {
      const { data, error } = await supabase
        .from("writings")
        .update({
          ...writing,
          cover_url: writing.cover_url || null,
          category: writing.category || null,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Writing;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["writings"] });
      queryClient.invalidateQueries({ queryKey: ["writing", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

// ===== Yazı Sil =====
export function useDeleteWriting() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("writings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["writings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}
