"use client";

import { X } from "lucide-react";
import { MOVIE_GENRES } from "@/types/app";
import { useMovieDirectors, type MovieFilters } from "@/hooks/useMovies";

interface MovieFilterPanelProps {
  filters: MovieFilters;
  onChange: (filters: MovieFilters) => void;
  onClose: () => void;
}

const statusOptions = [
  { value: "", label: "Tümü" },
  { value: "sirda", label: "Sırada" },
  { value: "izlendi", label: "İzlendi" },
];

export function MovieFilterPanel({ filters, onChange, onClose }: MovieFilterPanelProps) {
  const { data: directors } = useMovieDirectors();

  const activeCount = [
    filters.status,
    filters.genre,
    filters.director,
    filters.ratingMin !== undefined ? true : undefined,
    filters.ratingMax !== undefined ? true : undefined,
  ].filter(Boolean).length;

  return (
    <div className="bg-bg-surface border border-border rounded-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-display text-text-primary">
          Filtreler
          {activeCount > 0 && (
            <span className="ml-2 text-xs font-mono text-accent-primary">
              ({activeCount})
            </span>
          )}
        </h3>
        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <button
              onClick={() => onChange({})}
              className="text-xs text-text-muted hover:text-accent-primary transition-colors"
            >
              Temizle
            </button>
          )}
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary transition-colors lg:hidden"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">Durum</label>
        <select
          value={filters.status ?? ""}
          onChange={(e) => onChange({ ...filters, status: e.target.value || undefined })}
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">Tür</label>
        <select
          value={filters.genre ?? ""}
          onChange={(e) => onChange({ ...filters, genre: e.target.value || undefined })}
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          <option value="">Tümü</option>
          {MOVIE_GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">Yönetmen</label>
        <select
          value={filters.director ?? ""}
          onChange={(e) => onChange({ ...filters, director: e.target.value || undefined })}
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          <option value="">Tümü</option>
          {(directors ?? []).map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">Puan Aralığı</label>
        <div className="flex items-center gap-2">
          <input
            type="number" min={0} max={10} step={0.5}
            value={filters.ratingMin ?? ""}
            onChange={(e) => onChange({ ...filters, ratingMin: e.target.value ? parseFloat(e.target.value) : undefined })}
            placeholder="Min"
            className="flex-1 px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
          />
          <span className="text-text-muted text-xs">—</span>
          <input
            type="number" min={0} max={10} step={0.5}
            value={filters.ratingMax ?? ""}
            onChange={(e) => onChange({ ...filters, ratingMax: e.target.value ? parseFloat(e.target.value) : undefined })}
            placeholder="Max"
            className="flex-1 px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
          />
        </div>
      </div>
    </div>
  );
}
