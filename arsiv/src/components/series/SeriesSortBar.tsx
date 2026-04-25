"use client";

import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";
import type { SeriesSort, SeriesSortField } from "@/hooks/useSeries";

interface SeriesSortBarProps {
  sort: SeriesSort;
  onSortChange: (sort: SeriesSort) => void;
  search: string;
  onSearchChange: (search: string) => void;
  onToggleFilters: () => void;
  totalCount: number;
}

const sortOptions: { value: SeriesSortField; label: string }[] = [
  { value: "created_at", label: "Eklenme Tarihi" },
  { value: "title", label: "Başlık" },
  { value: "rating", label: "Puan" },
  { value: "release_year", label: "Çıkış Yılı" },
  { value: "updated_at", label: "Güncellenme" },
];

export function SeriesSortBar({
  sort, onSortChange, search, onSearchChange, onToggleFilters, totalCount,
}: SeriesSortBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
      <div className="relative flex-1 w-full sm:max-w-xs">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Dizi veya yapımcı ara..."
          className="w-full pl-8 pr-3 py-1.5 text-sm bg-bg-surface border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
        />
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <button
          onClick={onToggleFilters}
          className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 text-sm text-text-secondary border border-border rounded-button hover:bg-bg-subtle transition-colors"
        >
          <SlidersHorizontal size={14} />
          Filtreler
        </button>

        <select
          value={sort.field}
          onChange={(e) => onSortChange({ ...sort, field: e.target.value as SeriesSortField })}
          className="px-2.5 py-1.5 text-sm bg-bg-surface border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <button
          onClick={() => onSortChange({ ...sort, direction: sort.direction === "asc" ? "desc" : "asc" })}
          className="p-1.5 text-text-muted hover:text-text-primary border border-border rounded-button hover:bg-bg-subtle transition-colors"
          title={sort.direction === "asc" ? "Artan" : "Azalan"}
        >
          <ArrowUpDown size={14} className={sort.direction === "desc" ? "rotate-180" : ""} />
        </button>

        <span className="text-xs text-text-muted font-mono ml-auto sm:ml-2">
          {totalCount} dizi
        </span>
      </div>
    </div>
  );
}
