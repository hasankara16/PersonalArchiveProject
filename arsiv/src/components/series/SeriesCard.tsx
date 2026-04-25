"use client";

import Image from "next/image";
import { Tv, Star, CalendarRange } from "lucide-react";
import type { Series } from "@/types/app";
import { formatRating, calculateProgress } from "@/lib/utils";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

function formatDateRange(start: string | null, end: string | null): string | null {
  if (!start && !end) return null;
  if (start && end) return `${formatShortDate(start)} → ${formatShortDate(end)}`;
  if (start) return `${formatShortDate(start)} →`;
  return `→ ${formatShortDate(end!)}`;
}

const statusLabels: Record<string, string> = {
  sirda: "Sırada",
  izleniyor: "İzleniyor",
  izlendi: "İzlendi",
};

const statusColors: Record<string, string> = {
  sirda: "text-text-secondary",
  izleniyor: "text-accent-primary",
  izlendi: "text-status-success",
};

interface SeriesCardProps {
  series: Series;
  onEdit: (series: Series) => void;
  onDelete: (series: Series) => void;
}

export function SeriesCard({ series, onEdit, onDelete }: SeriesCardProps) {
  return (
    <div className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col">
      <div
        className="aspect-cover bg-bg-elevated relative overflow-hidden cursor-pointer"
        onClick={() => onEdit(series)}
      >
        {series.cover_url ? (
          <Image
            src={series.cover_url}
            alt={series.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Tv size={32} className="text-text-muted" />
          </div>
        )}

        {series.rating !== null && (
          <div className="absolute top-2 right-2 bg-accent-primary px-2.5 py-1 rounded-button shadow-[0_2px_8px_rgba(0,0,0,0.4)] flex items-center gap-1.5">
            <Star size={14} className="text-text-inverse fill-text-inverse" />
            <span className="text-sm font-mono font-semibold text-text-inverse">
              {formatRating(series.rating)}
            </span>
          </div>
        )}

        {/* Sezon/Bölüm badge */}
        {series.status === "izleniyor" && (
          <div className="absolute bottom-2 left-2 bg-bg-base/80 backdrop-blur-sm px-2 py-0.5 rounded-sm">
            <span className="text-xs font-mono text-accent-primary">
              S{series.current_season} B{series.current_episode}
            </span>
          </div>
        )}
      </div>

      <div className="p-3 flex-1">
        <h3
          className="text-base font-display text-text-primary truncate cursor-pointer hover:text-accent-primary transition-colors"
          onClick={() => onEdit(series)}
          title={series.title}
        >
          {series.title}
        </h3>
        {series.creator && (
          <p className="text-xs text-text-secondary truncate mt-0.5">{series.creator}</p>
        )}

        <div className="flex items-center justify-between mt-2">
          <span className={`text-xs font-mono ${statusColors[series.status]}`}>
            {statusLabels[series.status]}
          </span>
          {series.release_year && (
            <span className="text-xs text-text-secondary">{series.release_year}</span>
          )}
        </div>

        {series.genres.length > 0 && (
          <p className="text-xs text-text-secondary truncate mt-1.5">
            {series.genres.slice(0, 2).join(", ")}
          </p>
        )}

        {(() => {
          const range = formatDateRange(series.started_at, series.finished_at);
          return range ? (
            <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-border-subtle">
              <CalendarRange size={12} className="text-text-muted shrink-0" />
              <span className="text-[11px] font-mono text-text-muted truncate">
                {range}
              </span>
            </div>
          ) : null;
        })()}

        {(() => {
          let leftLabel: string;
          let rightLabel: string;
          let pct: number;
          let leftClass = "text-text-secondary";
          let rightClass = "text-accent-primary";
          let barClass = "bg-accent-primary";

          if (series.status === "izleniyor") {
            if (series.episodes_per_season) {
              pct = calculateProgress(series.current_episode, series.episodes_per_season);
              leftLabel = `S${series.current_season} · ${series.current_episode}/${series.episodes_per_season} bölüm`;
              rightLabel = `%${pct}`;
            } else {
              pct = 50;
              leftLabel = `S${series.current_season} B${series.current_episode}`;
              rightLabel = "İzleniyor";
              barClass = "bg-accent-primary/40";
            }
          } else if (series.status === "izlendi") {
            pct = 100;
            leftLabel = "Tamamlandı";
            rightLabel = series.total_seasons ? `${series.total_seasons} sezon` : "Baştan sona";
          } else {
            pct = 0;
            leftLabel = "İzlenmeyi bekliyor.";
            rightLabel = "—";
            leftClass = "text-text-muted";
            rightClass = "text-text-muted";
          }

          return (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-mono ${leftClass}`}>{leftLabel}</span>
                <span className={`text-xs font-mono ${rightClass}`}>{rightLabel}</span>
              </div>
              <div className="w-full h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                <div
                  className={`h-full ${barClass} rounded-full transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })()}
      </div>

      <div className="border-t border-border px-3 py-2 flex justify-end gap-2">
        <button
          onClick={() => onEdit(series)}
          className="text-xs text-text-muted hover:text-accent-primary transition-colors"
        >
          Düzenle
        </button>
        <button
          onClick={() => onDelete(series)}
          className="text-xs text-text-muted hover:text-status-error transition-colors"
        >
          Sil
        </button>
      </div>
    </div>
  );
}
