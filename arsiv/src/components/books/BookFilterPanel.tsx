"use client";

import { X } from "lucide-react";
import { BOOK_GENRES } from "@/types/app";
import { useBookAuthors, type BookFilters } from "@/hooks/useBooks";

interface BookFilterPanelProps {
  filters: BookFilters;
  onChange: (filters: BookFilters) => void;
  onClose: () => void;
}

const statusOptions = [
  { value: "", label: "Tümü" },
  { value: "sirda", label: "Sırada" },
  { value: "okunuyor", label: "Okunuyor" },
  { value: "okundu", label: "Okundu" },
];

export function BookFilterPanel({ filters, onChange, onClose }: BookFilterPanelProps) {
  const { data: authors } = useBookAuthors();

  const activeCount = [
    filters.status,
    filters.genre,
    filters.author,
    filters.ratingMin !== undefined ? true : undefined,
    filters.ratingMax !== undefined ? true : undefined,
  ].filter(Boolean).length;

  function clearAll() {
    onChange({});
  }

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
              onClick={clearAll}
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

      {/* Durum */}
      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">
          Durum
        </label>
        <select
          value={filters.status ?? ""}
          onChange={(e) =>
            onChange({ ...filters, status: e.target.value || undefined })
          }
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Tür */}
      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">
          Tür
        </label>
        <select
          value={filters.genre ?? ""}
          onChange={(e) =>
            onChange({ ...filters, genre: e.target.value || undefined })
          }
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          <option value="">Tümü</option>
          {BOOK_GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Yazar */}
      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">
          Yazar
        </label>
        <select
          value={filters.author ?? ""}
          onChange={(e) =>
            onChange({ ...filters, author: e.target.value || undefined })
          }
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          <option value="">Tümü</option>
          {(authors ?? []).map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Puan Aralığı */}
      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">
          Puan Aralığı
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={10}
            step={0.5}
            value={filters.ratingMin ?? ""}
            onChange={(e) =>
              onChange({
                ...filters,
                ratingMin: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            placeholder="Min"
            className="flex-1 px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
          />
          <span className="text-text-muted text-xs">—</span>
          <input
            type="number"
            min={0}
            max={10}
            step={0.5}
            value={filters.ratingMax ?? ""}
            onChange={(e) =>
              onChange({
                ...filters,
                ratingMax: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            placeholder="Max"
            className="flex-1 px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
          />
        </div>
      </div>
    </div>
  );
}
