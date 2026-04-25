import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Quote, SourceType } from "@/types/app";
import type { QuoteFormData } from "@/lib/validations/quote";

// ===== Filtre & Sıralama Tipleri =====
export interface QuoteFilters {
  source_type?: SourceType;
  search?: string;
}

export type QuoteSortField = "created_at" | "source_title";
export type SortDirection = "asc" | "desc";

export interface QuoteSort {
  field: QuoteSortField;
  direction: SortDirection;
}

interface QuotesResponse {
  data: Quote[];
  count: number;
}

const PAGE_SIZE = 12;

// ===== Alıntı Listesi =====
export function useQuotes(
  page: number,
  filters: QuoteFilters,
  sort: QuoteSort
) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["quotes", page, filters, sort],
    queryFn: async (): Promise<QuotesResponse> => {
      let query = supabase
        .from("quotes")
        .select("*", { count: "exact" });

      // Filtreler
      if (filters.source_type) {
        query = query.eq("source_type", filters.source_type);
      }
      if (filters.search) {
        query = query.or(
          `content.ilike.%${filters.search}%,source_title.ilike.%${filters.search}%`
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
        data: (data as Quote[]) ?? [],
        count: count ?? 0,
      };
    },
  });
}

// ===== Alıntı Ekle =====
export function useCreateQuote() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (quote: QuoteFormData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("quotes")
        .insert({
          user_id: user.id,
          source_type: quote.source_type,
          source_id: quote.source_id,
          source_title: quote.source_title,
          content: quote.content,
          reference: quote.reference || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Quote;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

// ===== Alıntı Güncelle =====
export function useUpdateQuote() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...quote }: QuoteFormData & { id: string }) => {
      const { data, error } = await supabase
        .from("quotes")
        .update({
          source_type: quote.source_type,
          source_id: quote.source_id,
          source_title: quote.source_title,
          content: quote.content,
          reference: quote.reference || null,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Quote;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
      queryClient.invalidateQueries({ queryKey: ["quote", variables.id] });
    },
  });
}

// ===== Alıntı Sil =====
export function useDeleteQuote() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("quotes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
    },
  });
}

// ===== Kaynak Arama (polimorfik — kaynak türüne göre tablo seçimi) =====
interface SourceItem {
  id: string;
  title: string;
}

// ===== Alıntı kaynak kapakları (polimorfik toplu çekim) =====
export function useQuoteSourceCovers(quotes: Quote[]) {
  const supabase = createClient();

  const tableMap: Record<SourceType, string> = {
    kitap: "books",
    film: "movies",
    dizi: "series",
    anime: "anime",
  };

  const key = quotes
    .map((q) => `${q.source_type}:${q.source_id}`)
    .sort()
    .join("|");

  return useQuery({
    queryKey: ["quote-source-covers", key],
    queryFn: async (): Promise<Record<string, string | null>> => {
      const grouped: Record<SourceType, string[]> = {
        kitap: [], film: [], dizi: [], anime: [],
      };
      for (const q of quotes) {
        if (!grouped[q.source_type].includes(q.source_id)) {
          grouped[q.source_type].push(q.source_id);
        }
      }

      const result: Record<string, string | null> = {};
      await Promise.all(
        (Object.keys(grouped) as SourceType[]).map(async (type) => {
          const ids = grouped[type];
          if (ids.length === 0) return;
          const { data, error } = await supabase
            .from(tableMap[type])
            .select("id, cover_url")
            .in("id", ids);
          if (error) return;
          for (const row of (data as { id: string; cover_url: string | null }[]) ?? []) {
            result[`${type}:${row.id}`] = row.cover_url;
          }
        })
      );
      return result;
    },
    enabled: quotes.length > 0,
    staleTime: 60_000,
  });
}

export function useSourceSearch(sourceType: SourceType | null, search: string) {
  const supabase = createClient();

  const tableMap: Record<SourceType, string> = {
    kitap: "books",
    film: "movies",
    dizi: "series",
    anime: "anime",
  };

  return useQuery({
    queryKey: ["source-search", sourceType, search],
    queryFn: async (): Promise<SourceItem[]> => {
      if (!sourceType) return [];

      const table = tableMap[sourceType];
      let query = supabase
        .from(table)
        .select("id, title")
        .order("title", { ascending: true })
        .limit(50);

      if (search) {
        query = query.ilike("title", `%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data as SourceItem[]) ?? [];
    },
    enabled: !!sourceType,
  });
}
