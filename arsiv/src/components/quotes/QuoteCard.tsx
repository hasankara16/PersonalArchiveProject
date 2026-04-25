"use client";

import Image from "next/image";
import { BookOpen, Film, Tv, Sparkles, Pencil, Trash2 } from "lucide-react";
import type { Quote, SourceType } from "@/types/app";
import { formatDate } from "@/lib/utils";

interface QuoteCardProps {
  quote: Quote;
  coverUrl?: string | null;
  onEdit: (quote: Quote) => void;
  onDelete: (quote: Quote) => void;
}

const sourceIcons: Record<SourceType, typeof BookOpen> = {
  kitap: BookOpen,
  film: Film,
  dizi: Tv,
  anime: Sparkles,
};

const sourceLabels: Record<SourceType, string> = {
  kitap: "Kitap",
  film: "Film",
  dizi: "Dizi",
  anime: "Anime",
};

export function QuoteCard({ quote, coverUrl, onEdit, onDelete }: QuoteCardProps) {
  const Icon = sourceIcons[quote.source_type];

  return (
    <div className="group bg-bg-surface border border-border rounded-card p-5 pl-6 transition-colors hover:border-accent-primary/40 relative flex gap-5">
      <div className="shrink-0 w-20 sm:w-24 aspect-cover rounded-sm overflow-hidden bg-bg-elevated border border-border/60 relative">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={quote.source_title}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon size={24} className="text-text-muted" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 relative">
        <div className="absolute -top-1 -right-1 text-accent-primary/15 font-display text-5xl leading-none select-none pointer-events-none">
          &ldquo;
        </div>

        <blockquote className="text-sm text-text-primary leading-relaxed italic pr-10 mb-4">
          &ldquo;{quote.content}&rdquo;
        </blockquote>

        {quote.reference && (
          <p className="text-xs text-text-muted font-mono mb-3">
            — {quote.reference}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-border/60 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Icon size={14} className="text-accent-primary shrink-0" />
            <span className="text-xs text-text-secondary truncate">
              {quote.source_title}
            </span>
            <span className="text-[10px] text-text-muted font-mono uppercase shrink-0">
              {sourceLabels[quote.source_type]}
            </span>
            <span className="text-[10px] text-text-muted font-mono shrink-0">
              · {formatDate(quote.created_at)}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onEdit(quote)}
              className="p-1.5 rounded-button text-text-secondary hover:text-accent-primary hover:bg-bg-subtle transition-colors"
              title="Düzenle"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => onDelete(quote)}
              className="p-1.5 rounded-button text-text-secondary hover:text-status-error hover:bg-bg-subtle transition-colors"
              title="Sil"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
