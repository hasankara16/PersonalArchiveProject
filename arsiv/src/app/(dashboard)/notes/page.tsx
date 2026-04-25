"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown, Search, StickyNote } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { NoteCard } from "@/components/notes/NoteCard";
import { NoteEditGate } from "@/components/notes/NoteEditGate";
import {
  useNotes,
  type NoteFilters,
  type NoteItem,
  type NoteSort,
  type NoteSortField,
} from "@/hooks/useNotes";
import type { SourceType } from "@/types/app";

const sortOptions: { value: NoteSortField; label: string }[] = [
  { value: "updated_at", label: "Güncellenme" },
  { value: "source_title", label: "Kaynak" },
];

const sourceFilters: { value: SourceType | "all"; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "kitap", label: "Kitap" },
  { value: "film", label: "Film" },
  { value: "dizi", label: "Dizi" },
  { value: "anime", label: "Anime" },
];

export default function NotesPage() {
  const [filters, setFilters] = useState<NoteFilters>({});
  const [sort, setSort] = useState<NoteSort>({
    field: "updated_at",
    direction: "desc",
  });
  const [search, setSearch] = useState("");
  const [editingSource, setEditingSource] = useState<{
    type: SourceType;
    id: string;
  } | null>(null);

  function handleEdit(note: NoteItem) {
    setEditingSource({ type: note.source_type, id: note.source_id });
  }

  const activeFilters = useMemo(
    () => ({ ...filters, search: search || undefined }),
    [filters, search]
  );

  const { data, isLoading } = useNotes(activeFilters, sort);
  const notes = data ?? [];
  const totalCount = notes.length;

  const activeSource = filters.source_type ?? "all";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle
          title="Notlar"
          subtitle="Arşivinizdeki içeriklere bıraktığınız notlar"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full sm:max-w-xs">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Not veya kaynak ara..."
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-bg-surface border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={sort.field}
            onChange={(e) =>
              setSort({ ...sort, field: e.target.value as NoteSortField })
            }
            className="px-2.5 py-1.5 text-sm bg-bg-surface border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            onClick={() =>
              setSort({
                ...sort,
                direction: sort.direction === "asc" ? "desc" : "asc",
              })
            }
            className="p-1.5 text-text-muted hover:text-text-primary border border-border rounded-button hover:bg-bg-subtle transition-colors"
            title={sort.direction === "asc" ? "Artan" : "Azalan"}
          >
            <ArrowUpDown
              size={14}
              className={sort.direction === "desc" ? "rotate-180" : ""}
            />
          </button>

          <span className="text-xs text-text-muted font-mono ml-auto sm:ml-2">
            {totalCount} not
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {sourceFilters.map((opt) => {
          const isActive = activeSource === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() =>
                setFilters({
                  source_type:
                    opt.value === "all" ? undefined : (opt.value as SourceType),
                })
              }
              className={`px-3 py-1 text-xs rounded-button border transition-colors ${
                isActive
                  ? "bg-accent-subtle border-accent-primary text-accent-primary"
                  : "border-border text-text-secondary hover:bg-bg-subtle"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-bg-surface border border-border rounded-card p-5 flex gap-5"
            >
              <div className="shrink-0 w-24 aspect-cover bg-bg-elevated rounded-sm animate-pulse" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-bg-elevated rounded animate-pulse w-full" />
                <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2 mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
            <StickyNote size={32} className="text-text-muted" />
          </div>
          <h3 className="font-display text-lg text-text-primary mb-2">
            Henüz not yok.
          </h3>
          <p className="text-sm text-text-muted max-w-sm">
            Kitap, film, dizi veya anime eklerken bıraktığınız notlar burada
            toplanır.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onEdit={handleEdit} />
          ))}
        </div>
      )}

      <NoteEditGate
        source={editingSource}
        onClose={() => setEditingSource(null)}
      />
    </div>
  );
}
