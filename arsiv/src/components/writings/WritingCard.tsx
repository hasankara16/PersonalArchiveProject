"use client";

import Image from "next/image";
import { PenLine, Clock } from "lucide-react";
import type { Writing } from "@/types/app";
import { estimateReadingTime, formatDate } from "@/lib/utils";

const statusLabels: Record<string, string> = {
  taslak: "Taslak",
  yayinda: "Yayında",
};

const statusColors: Record<string, string> = {
  taslak: "text-text-secondary",
  yayinda: "text-status-success",
};

interface WritingCardProps {
  writing: Writing;
  onEdit: (writing: Writing) => void;
  onDelete: (writing: Writing) => void;
  onRead: (writing: Writing) => void;
}

export function WritingCard({ writing, onEdit, onDelete, onRead }: WritingCardProps) {
  const readingTime = estimateReadingTime(writing.content);
  const excerpt = writing.content
    .replace(/[#*_`~>\-\[\]()!]/g, "")
    .slice(0, 120)
    .trim();

  return (
    <div className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col">
      {/* Kapak */}
      <div
        className="aspect-[16/9] bg-bg-elevated relative overflow-hidden cursor-pointer"
        onClick={() => (writing.status === "yayinda" ? onRead(writing) : onEdit(writing))}
      >
        {writing.cover_url ? (
          <Image
            src={writing.cover_url}
            alt={writing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <PenLine size={32} className="text-text-muted" />
          </div>
        )}

        {/* Okuma süresi badge */}
        <div className="absolute top-2 right-2 bg-bg-base/80 backdrop-blur-sm px-2 py-0.5 rounded-sm flex items-center gap-1">
          <Clock size={11} className="text-text-muted" />
          <span className="text-xs font-mono text-text-muted">
            {readingTime} dk
          </span>
        </div>
      </div>

      {/* İçerik */}
      <div className="p-4 flex-1 flex flex-col">
        <h3
          className="text-base font-display text-text-primary line-clamp-2 cursor-pointer hover:text-accent-primary transition-colors"
          onClick={() => (writing.status === "yayinda" ? onRead(writing) : onEdit(writing))}
          title={writing.title}
        >
          {writing.title}
        </h3>

        {writing.category && (
          <span className="text-xs text-accent-primary font-mono mt-1">
            {writing.category}
          </span>
        )}

        {excerpt && (
          <p className="text-xs text-text-secondary mt-2 line-clamp-2 leading-relaxed">
            {excerpt}…
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-3">
          <span className="text-[11px] text-text-secondary font-mono">
            {formatDate(writing.updated_at)}
          </span>
          <span className={`text-xs font-mono ${statusColors[writing.status]}`}>
            {statusLabels[writing.status]}
          </span>
        </div>
      </div>

      {/* Alt aksiyonlar */}
      <div className="border-t border-border px-4 py-2 flex justify-end gap-2">
        {writing.status === "yayinda" && (
          <button
            onClick={() => onRead(writing)}
            className="text-xs text-text-muted hover:text-accent-primary transition-colors"
          >
            Oku
          </button>
        )}
        <button
          onClick={() => onEdit(writing)}
          className="text-xs text-text-muted hover:text-accent-primary transition-colors"
        >
          Düzenle
        </button>
        <button
          onClick={() => onDelete(writing)}
          className="text-xs text-text-muted hover:text-status-error transition-colors"
        >
          Sil
        </button>
      </div>
    </div>
  );
}
