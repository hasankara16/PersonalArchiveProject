import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Book } from "@/types/app";
import type { BookFormData } from "@/lib/validations/book";

// ===== Filtre & Sıralama Tipleri =====
export interface BookFilters {
  status?: string;
  genre?: string;
  author?: string;
  ratingMin?: number;
  ratingMax?: number;
  search?: string;
}

export type BookSortField = "title" | "author" | "rating" | "created_at" | "updated_at";
export type SortDirection = "asc" | "desc";

export interface BookSort {
  field: BookSortField;
  direction: SortDirection;
}

interface BooksResponse {
  data: Book[];
  count: number;
}

const PAGE_SIZE = 12;

// ===== Kitap Listesi =====
export function useBooks(
  page: number,
  filters: BookFilters,
  sort: BookSort
) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["books", page, filters, sort],
    queryFn: async (): Promise<BooksResponse> => {
      let query = supabase
        .from("books")
        .select("*", { count: "exact" });

      // Filtreler
      if (filters.status) {
        query = query.eq("status", filters.status);
      }
      if (filters.genre) {
        query = query.contains("genres", [filters.genre]);
      }
      if (filters.author) {
        query = query.ilike("author", `%${filters.author}%`);
      }
      if (filters.ratingMin !== undefined) {
        query = query.gte("rating", filters.ratingMin);
      }
      if (filters.ratingMax !== undefined) {
        query = query.lte("rating", filters.ratingMax);
      }
      if (filters.search) {
        query = query.or(
          `title.ilike.%${filters.search}%,author.ilike.%${filters.search}%`
        );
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
        data: (data as Book[]) ?? [],
        count: count ?? 0,
      };
    },
  });
}

// ===== Tek Kitap =====
export function useBook(id: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["book", id],
    queryFn: async (): Promise<Book> => {
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Book;
    },
    enabled: !!id,
  });
}

// ===== Kitap Ekle =====
export function useCreateBook() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (book: BookFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("books")
        .insert({
          ...book,
          user_id: user.id,
          cover_url: book.cover_url || null,
          page_count: book.page_count ?? null,
          rating: book.rating ?? null,
          started_at: book.started_at || null,
          finished_at: book.finished_at || null,
          notes: book.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Book;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

// ===== Kitap Güncelle =====
export function useUpdateBook() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...book }: BookFormData & { id: string }) => {
      const { data, error } = await supabase
        .from("books")
        .update({
          ...book,
          cover_url: book.cover_url || null,
          page_count: book.page_count ?? null,
          rating: book.rating ?? null,
          started_at: book.started_at || null,
          finished_at: book.finished_at || null,
          notes: book.notes || null,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Book;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["book", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

// ===== Kitap Sil =====
export function useDeleteBook() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("books").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

// ===== Sayfa Hızlı Güncelleme =====
export function useUpdateBookProgress() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, current_page }: { id: string; current_page: number }) => {
      const { error } = await supabase
        .from("books")
        .update({ current_page })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["book", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["active-items"] });
    },
  });
}

// ===== Benzersiz Yazarlar (filtre için) =====
export function useBookAuthors() {
  const supabase = createClient();

  return useQuery({
    queryKey: ["book-authors"],
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase
        .from("books")
        .select("author")
        .order("author");

      if (error) throw error;

      const unique = Array.from(new Set((data ?? []).map((d) => d.author)));
      return unique;
    },
  });
}
