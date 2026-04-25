"use client";

import Image from "next/image";
import { BookOpen, Film, Tv, Sparkles, PenLine } from "lucide-react";
import type { TimelineItem, TimelineCategory } from "@/hooks/useTimeline";

const categoryIcons: Record<TimelineCategory, React.ElementType> = {
  kitap: BookOpen,
  film: Film,
  dizi: Tv,
  anime: Sparkles,
  yazi: PenLine,
};

const categoryLabels: Record<TimelineCategory, string> = {
  kitap: "Kitap",
  film: "Film",
  dizi: "Dizi",
  anime: "Anime",
  yazi: "Yazı",
};

const categoryColors: Record<TimelineCategory, string> = {
  kitap: "text-[#C8922A]",
  film: "text-[#7A9E7E]",
  dizi: "text-[#8B7EC8]",
  anime: "text-[#C87A7A]",
  yazi: "text-[#7AABB8]",
};

interface TimelineCardProps {
  item: TimelineItem;
}

export function TimelineCard({ item }: TimelineCardProps) {
  const Icon = categoryIcons[item.category];
  const dateStr = new Date(item.date).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
  });

  return (
    <div className="flex items-center gap-4 bg-bg-surface border border-border rounded-card p-4 hover:border-border-accent transition-colors">
      {/* Kapak / ikon */}
      {item.cover_url ? (
        <div className="w-14 h-20 rounded overflow-hidden shrink-0 bg-bg-elevated">
          <Image
            src={item.cover_url}
            alt={item.title}
            width={56}
            height={80}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-14 h-20 rounded bg-bg-elevated flex items-center justify-center shrink-0">
          <Icon size={20} className={categoryColors[item.category]} />
        </div>
      )}

      {/* İçerik */}
      <div className="flex-1 min-w-0">
        <p className="text-base text-text-primary font-body truncate">
          {item.title}
        </p>
        {item.subtitle && (
          <p className="text-sm text-text-muted truncate mt-0.5">{item.subtitle}</p>
        )}
      </div>

      {/* Kategori + tarih */}
      <div className="shrink-0 text-right">
        <div className={`flex items-center gap-1.5 ${categoryColors[item.category]}`}>
          <Icon size={14} />
          <span className="text-sm">{categoryLabels[item.category]}</span>
        </div>
        <p className="text-xs text-text-muted font-mono mt-1">{dateStr}</p>
      </div>
    </div>
  );
}
