"use client";

import Image from "next/image";
import { Sparkles, Star, CalendarRange } from "lucide-react";
import type { Anime } from "@/types/app";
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

interface AnimeCardProps {
  anime: Anime;
  onEdit: (anime: Anime) => void;
  onDelete: (anime: Anime) => void;
}

export function AnimeCard({ anime, onEdit, onDelete }: AnimeCardProps) {
  return (
    <div className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col">
      <div
        className="aspect-cover bg-bg-elevated relative overflow-hidden cursor-pointer"
        onClick={() => onEdit(anime)}
      >
        {anime.cover_url ? (
          <Image
            src={anime.cover_url}
            alt={anime.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Sparkles size={32} className="text-text-muted" />
          </div>
        )}

        {anime.rating !== null && (
          <div className="absolute top-2 right-2 bg-accent-primary px-2.5 py-1 rounded-button shadow-[0_2px_8px_rgba(0,0,0,0.4)] flex items-center gap-1.5">
            <Star size={14} className="text-text-inverse fill-text-inverse" />
            <span className="text-sm font-mono font-semibold text-text-inverse">
              {formatRating(anime.rating)}
            </span>
          </div>
        )}

        {anime.status === "izleniyor" && (
          <div className="absolute bottom-2 left-2 bg-bg-base/80 backdrop-blur-sm px-2 py-0.5 rounded-sm">
            <span className="text-xs font-mono text-accent-primary">
              S{anime.current_season} B{anime.current_episode}
            </span>
          </div>
        )}
      </div>

      <div className="p-3 flex-1">
        <h3
          className="text-base font-display text-text-primary truncate cursor-pointer hover:text-accent-primary transition-colors"
          onClick={() => onEdit(anime)}
          title={anime.title}
        >
          {anime.title}
        </h3>
        {anime.studio && (
          <p className="text-xs text-text-secondary truncate mt-0.5">{anime.studio}</p>
        )}

        <div className="flex items-center justify-between mt-2">
          <span className={`text-xs font-mono ${statusColors[anime.status]}`}>
            {statusLabels[anime.status]}
          </span>
          {anime.release_year && (
            <span className="text-xs text-text-secondary">{anime.release_year}</span>
          )}
        </div>

        {anime.genres.length > 0 && (
          <p className="text-xs text-text-secondary truncate mt-1.5">
            {anime.genres.slice(0, 2).join(", ")}
          </p>
        )}

        {(() => {
          const range = formatDateRange(anime.started_at, anime.finished_at);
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

          if (anime.status === "izleniyor") {
            if (anime.episodes_per_season) {
              pct = calculateProgress(anime.current_episode, anime.episodes_per_season);
              leftLabel = `S${anime.current_season} · ${anime.current_episode}/${anime.episodes_per_season} bölüm`;
              rightLabel = `%${pct}`;
            } else {
              pct = 50;
              leftLabel = `S${anime.current_season} B${anime.current_episode}`;
              rightLabel = "İzleniyor";
              barClass = "bg-accent-primary/40";
            }
          } else if (anime.status === "izlendi") {
            pct = 100;
            leftLabel = "Tamamlandı";
            rightLabel = anime.total_seasons ? `${anime.total_seasons} sezon` : "Baştan sona";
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
          onClick={() => onEdit(anime)}
          className="text-xs text-text-muted hover:text-accent-primary transition-colors"
        >
          Düzenle
        </button>
        <button
          onClick={() => onDelete(anime)}
          className="text-xs text-text-muted hover:text-status-error transition-colors"
        >
          Sil
        </button>
      </div>
    </div>
  );
}
