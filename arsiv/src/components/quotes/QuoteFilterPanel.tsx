"use client";

import { X } from "lucide-react";
import type { QuoteFilters } from "@/hooks/useQuotes";

interface QuoteFilterPanelProps {
  filters: QuoteFilters;
  onChange: (filters: QuoteFilters) => void;
  onClose: () => void;
}

const sourceTypeOptions = [
  { value: "", label: "Tümü" },
  { value: "kitap", label: "Kitap" },
  { value: "film", label: "Film" },
  { value: "dizi", label: "Dizi" },
  { value: "anime", label: "Anime" },
];

export function QuoteFilterPanel({ filters, onChange, onClose }: QuoteFilterPanelProps) {
  const activeCount = [filters.source_type].filter(Boolean).length;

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

      {/* Kaynak Türü */}
      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">
          Kaynak Türü
        </label>
        <select
          value={filters.source_type ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              source_type: (e.target.value || undefined) as QuoteFilters["source_type"],
            })
          }
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          {sourceTypeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
