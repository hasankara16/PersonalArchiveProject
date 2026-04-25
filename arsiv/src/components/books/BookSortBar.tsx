"use client";

import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";
import type { BookSort, BookSortField } from "@/hooks/useBooks";

interface BookSortBarProps {
  sort: BookSort;
  onSortChange: (sort: BookSort) => void;
  search: string;
  onSearchChange: (search: string) => void;
  onToggleFilters: () => void;
  totalCount: number;
}

const sortOptions: { value: BookSortField; label: string }[] = [
  { value: "created_at", label: "Eklenme Tarihi" },
  { value: "title", label: "Başlık" },
  { value: "author", label: "Yazar" },
  { value: "rating", label: "Puan" },
  { value: "updated_at", label: "Güncellenme" },
];

export function BookSortBar({
  sort,
  onSortChange,
  search,
  onSearchChange,
  onToggleFilters,
  totalCount,
}: BookSortBarProps) {
  function toggleDirection() {
    onSortChange({
      ...sort,
      direction: sort.direction === "asc" ? "desc" : "asc",
    });
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
      {/* Arama */}
      <div className="relative flex-1 w-full sm:max-w-xs">
        <Search
          size={14}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Kitap veya yazar ara..."
          className="w-full pl-8 pr-3 py-1.5 text-sm bg-bg-surface border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
        />
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        {/* Filtre toggle (mobil) */}
        <button
          onClick={onToggleFilters}
          className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 text-sm text-text-secondary border border-border rounded-button hover:bg-bg-subtle transition-colors"
        >
          <SlidersHorizontal size={14} />
          Filtreler
        </button>

        {/* Sıralama */}
        <select
          value={sort.field}
          onChange={(e) =>
            onSortChange({ ...sort, field: e.target.value as BookSortField })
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
          onClick={toggleDirection}
          className="p-1.5 text-text-muted hover:text-text-primary border border-border rounded-button hover:bg-bg-subtle transition-colors"
          title={sort.direction === "asc" ? "Artan" : "Azalan"}
        >
          <ArrowUpDown
            size={14}
            className={sort.direction === "desc" ? "rotate-180" : ""}
          />
        </button>

        {/* Toplam */}
        <span className="text-xs text-text-muted font-mono ml-auto sm:ml-2">
          {totalCount} kitap
        </span>
      </div>
    </div>
  );
}
