"use client";

import { X } from "lucide-react";
import { WRITING_CATEGORIES } from "@/types/app";
import type { WritingFilters } from "@/hooks/useWritings";

interface WritingFilterPanelProps {
  filters: WritingFilters;
  onChange: (filters: WritingFilters) => void;
  onClose: () => void;
}

const statusOptions = [
  { value: "", label: "Tümü" },
  { value: "taslak", label: "Taslak" },
  { value: "yayinda", label: "Yayında" },
];

export function WritingFilterPanel({ filters, onChange, onClose }: WritingFilterPanelProps) {
  const activeCount = [filters.status, filters.category].filter(Boolean).length;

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

      {/* Kategori */}
      <div>
        <label className="text-xs text-text-secondary font-body block mb-1.5">
          Kategori
        </label>
        <select
          value={filters.category ?? ""}
          onChange={(e) =>
            onChange({ ...filters, category: e.target.value || undefined })
          }
          className="w-full px-2.5 py-1.5 text-sm bg-bg-elevated border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          <option value="">Tümü</option>
          {WRITING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
