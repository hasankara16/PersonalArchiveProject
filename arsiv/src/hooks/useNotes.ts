import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { SourceType } from "@/types/app";

export interface NoteItem {
  id: string;
  source_type: SourceType;
  source_id: string;
  source_title: string;
  cover_url: string | null;
  notes: string;
  updated_at: string;
}

export interface NoteFilters {
  source_type?: SourceType;
  search?: string;
}

export type NoteSortField = "updated_at" | "source_title";
export type SortDirection = "asc" | "desc";

export interface NoteSort {
  field: NoteSortField;
  direction: SortDirection;
}

export function useNotes(filters: NoteFilters, sort: NoteSort) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["notes", filters, sort],
    queryFn: async (): Promise<NoteItem[]> => {
      const tables: { type: SourceType; table: string }[] = [
        { type: "kitap", table: "books" },
        { type: "film", table: "movies" },
        { type: "dizi", table: "series" },
        { type: "anime", table: "anime" },
      ];

      const results = await Promise.all(
        tables.map(async ({ type, table }) => {
          const { data, error } = await supabase
            .from(table)
            .select("id, title, cover_url, notes, updated_at")
            .not("notes", "is", null)
            .neq("notes", "");
          if (error) return [];
          return ((data as {
            id: string;
            title: string;
            cover_url: string | null;
            notes: string | null;
            updated_at: string;
          }[]) ?? [])
            .filter((r) => r.notes && r.notes.trim().length > 0)
            .map<NoteItem>((r) => ({
              id: `${type}:${r.id}`,
              source_type: type,
              source_id: r.id,
              source_title: r.title,
              cover_url: r.cover_url,
              notes: r.notes!,
              updated_at: r.updated_at,
            }));
        })
      );

      let all = results.flat();

      if (filters.source_type) {
        all = all.filter((n) => n.source_type === filters.source_type);
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        all = all.filter(
          (n) =>
            n.notes.toLowerCase().includes(q) ||
            n.source_title.toLowerCase().includes(q)
        );
      }

      all.sort((a, b) => {
        const dir = sort.direction === "asc" ? 1 : -1;
        if (sort.field === "source_title") {
          return a.source_title.localeCompare(b.source_title, "tr") * dir;
        }
        return (
          (new Date(a.updated_at).getTime() -
            new Date(b.updated_at).getTime()) *
          dir
        );
      });

      return all;
    },
  });
}
