"use client";

import Image from "next/image";
import { BookOpen, Film, Tv, Sparkles, Pencil } from "lucide-react";
import type { SourceType } from "@/types/app";
import type { NoteItem } from "@/hooks/useNotes";
import { formatDate } from "@/lib/utils";

interface NoteCardProps {
  note: NoteItem;
  onEdit: (note: NoteItem) => void;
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

export function NoteCard({ note, onEdit }: NoteCardProps) {
  const Icon = sourceIcons[note.source_type];

  return (
    <div className="group bg-bg-surface border border-border rounded-card p-5 pl-6 transition-colors hover:border-accent-primary/40 relative flex gap-5">
      <div className="shrink-0 w-20 sm:w-24 aspect-cover rounded-sm overflow-hidden bg-bg-elevated border border-border/60 relative">
        {note.cover_url ? (
          <Image
            src={note.cover_url}
            alt={note.source_title}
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

      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap mb-4">
          {note.notes}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-border/60 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Icon size={14} className="text-accent-primary shrink-0" />
            <span className="text-xs text-text-secondary truncate">
              {note.source_title}
            </span>
            <span className="text-[10px] text-text-muted font-mono uppercase shrink-0">
              {sourceLabels[note.source_type]}
            </span>
            <span className="text-[10px] text-text-muted font-mono shrink-0">
              · {formatDate(note.updated_at)}
            </span>
          </div>

          <button
            onClick={() => onEdit(note)}
            className="p-1.5 rounded-button text-text-secondary hover:text-accent-primary hover:bg-bg-subtle transition-colors shrink-0"
            title="Notu düzenle"
          >
            <Pencil size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
