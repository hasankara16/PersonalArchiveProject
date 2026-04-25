"use client";

import Image from "next/image";
import { Film, Star, CalendarCheck } from "lucide-react";
import type { Movie } from "@/types/app";
import { formatRating } from "@/lib/utils";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

const statusLabels: Record<string, string> = {
  sirda: "Sırada",
  izlendi: "İzlendi",
};

const statusColors: Record<string, string> = {
  sirda: "text-text-secondary",
  izlendi: "text-status-success",
};

interface MovieCardProps {
  movie: Movie;
  onEdit: (movie: Movie) => void;
  onDelete: (movie: Movie) => void;
}

export function MovieCard({ movie, onEdit, onDelete }: MovieCardProps) {
  return (
    <div className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col">
      {/* Kapak */}
      <div
        className="aspect-cover bg-bg-elevated relative overflow-hidden cursor-pointer"
        onClick={() => onEdit(movie)}
      >
        {movie.cover_url ? (
          <Image
            src={movie.cover_url}
            alt={movie.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Film size={32} className="text-text-muted" />
          </div>
        )}

        {movie.rating !== null && (
          <div className="absolute top-2 right-2 bg-accent-primary px-2.5 py-1 rounded-button shadow-[0_2px_8px_rgba(0,0,0,0.4)] flex items-center gap-1.5">
            <Star size={14} className="text-text-inverse fill-text-inverse" />
            <span className="text-sm font-mono font-semibold text-text-inverse">
              {formatRating(movie.rating)}
            </span>
          </div>
        )}
      </div>

      {/* İçerik */}
      <div className="p-3 flex-1">
        <h3
          className="text-base font-display text-text-primary truncate cursor-pointer hover:text-accent-primary transition-colors"
          onClick={() => onEdit(movie)}
          title={movie.title}
        >
          {movie.title}
        </h3>
        {movie.director && (
          <p className="text-xs text-text-secondary truncate mt-0.5">{movie.director}</p>
        )}

        <div className="flex items-center justify-between mt-2">
          <span className={`text-xs font-mono ${statusColors[movie.status]}`}>
            {statusLabels[movie.status]}
          </span>
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            {movie.release_year && <span>{movie.release_year}</span>}
            {movie.duration_min && <span>{movie.duration_min} dk</span>}
          </div>
        </div>

        {movie.genres.length > 0 && (
          <p className="text-xs text-text-secondary truncate mt-1.5">
            {movie.genres.slice(0, 2).join(", ")}
          </p>
        )}

        {/* Durum slotu — tüm statülerde aynı yükseklik */}
        {(() => {
          let leftLabel: string;
          let rightLabel: string;
          let pct: number;
          let leftClass = "text-text-secondary";
          let rightClass = "text-accent-primary";
          const barClass = "bg-accent-primary";

          if (movie.status === "izlendi") {
            pct = 100;
            leftLabel = "Tamamlandı";
            rightLabel = movie.duration_min ? `${movie.duration_min} dk` : "İzlendi";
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

        {movie.watched_at && (
          <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-border-subtle">
            <CalendarCheck size={12} className="text-text-muted shrink-0" />
            <span className="text-[11px] font-mono text-text-muted">
              {formatShortDate(movie.watched_at)}
            </span>
          </div>
        )}
      </div>

      {/* Alt aksiyonlar */}
      <div className="border-t border-border px-3 py-2 flex justify-end gap-2">
        <button
          onClick={() => onEdit(movie)}
          className="text-xs text-text-muted hover:text-accent-primary transition-colors"
        >
          Düzenle
        </button>
        <button
          onClick={() => onDelete(movie)}
          className="text-xs text-text-muted hover:text-status-error transition-colors"
        >
          Sil
        </button>
      </div>
    </div>
  );
}
