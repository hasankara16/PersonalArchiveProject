"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { TimelineMonthGroup } from "@/components/timeline/TimelineMonthGroup";
import { useTimeline } from "@/hooks/useTimeline";

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 2025;

const MONTH_OPTIONS = [
  { value: null, label: "Tüm Aylar" },
  { value: 1, label: "Ocak" },
  { value: 2, label: "Şubat" },
  { value: 3, label: "Mart" },
  { value: 4, label: "Nisan" },
  { value: 5, label: "Mayıs" },
  { value: 6, label: "Haziran" },
  { value: 7, label: "Temmuz" },
  { value: 8, label: "Ağustos" },
  { value: 9, label: "Eylül" },
  { value: 10, label: "Ekim" },
  { value: 11, label: "Kasım" },
  { value: 12, label: "Aralık" },
];

export default function TimelinePage() {
  const [year, setYear] = useState(CURRENT_YEAR);
  const [monthFilter, setMonthFilter] = useState<number | null>(null);

  const { data: months, isLoading } = useTimeline(year, monthFilter);

  const totalItems = months?.reduce((sum, m) => sum + m.items.length, 0) ?? 0;

  return (
    <div>
      <PageTitle title="Zaman Çizelgesi" subtitle="Kronolojik içerik geçmişiniz" />

      {/* Filtreler */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 my-6">
        {/* Yıl seçici */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setYear((y) => Math.max(MIN_YEAR, y - 1))}
            disabled={year <= MIN_YEAR}
            className="p-1.5 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-display text-xl text-text-primary min-w-[60px] text-center">
            {year}
          </span>
          <button
            onClick={() => setYear((y) => Math.min(CURRENT_YEAR, y + 1))}
            disabled={year >= CURRENT_YEAR}
            className="p-1.5 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Ay filtresi */}
        <select
          value={monthFilter ?? ""}
          onChange={(e) =>
            setMonthFilter(e.target.value ? Number(e.target.value) : null)
          }
          className="px-2.5 py-1.5 text-sm bg-bg-surface border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
        >
          {MONTH_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value ?? ""}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Toplam */}
        <span className="text-xs text-text-muted font-mono ml-auto">
          {totalItems} içerik
        </span>
      </div>

      {/* İçerik */}
      {isLoading ? (
        <div className="space-y-6 max-w-2xl">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-1 h-8 bg-bg-elevated rounded-full" />
                <div className="h-5 bg-bg-elevated rounded animate-pulse w-24" />
              </div>
              <div className="ml-4 pl-4 border-l border-border space-y-2">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div
                    key={j}
                    className="bg-bg-surface border border-border rounded-card p-3 flex items-center gap-3"
                  >
                    <div className="w-10 h-14 bg-bg-elevated rounded animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-bg-elevated rounded animate-pulse w-2/3" />
                      <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : !months || months.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
            <CalendarDays size={32} className="text-text-muted" />
          </div>
          <h3 className="font-display text-lg text-text-primary mb-2">
            {monthFilter
              ? `${MONTH_OPTIONS.find((m) => m.value === monthFilter)?.label} ${year} için kayıt yok.`
              : `${year} için tamamlanan içerik yok.`}
          </h3>
          <p className="text-sm text-text-muted max-w-sm">
            Kitap okuyun, film izleyin veya yazı yazın — tamamladığınız içerikler burada kronolojik olarak görünecek.
          </p>
        </div>
      ) : (
        <div className="max-w-2xl space-y-8">
          {months.map((monthData) => (
            <TimelineMonthGroup
              key={monthData.month}
              monthData={monthData}
              year={year}
            />
          ))}
        </div>
      )}
    </div>
  );
}
