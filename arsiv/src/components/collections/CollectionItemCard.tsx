"use client";

import Image from "next/image";
import { BookOpen, Film, Tv, Sparkles, PenLine, X } from "lucide-react";
import type { CollectionItemType } from "@/types/app";
import type { CollectionDetailItem } from "@/hooks/useCollections";

const typeIcons: Record<CollectionItemType, typeof BookOpen> = {
  kitap: BookOpen,
  film: Film,
  dizi: Tv,
  anime: Sparkles,
  yazi: PenLine,
};

const typeLabels: Record<CollectionItemType, string> = {
  kitap: "Kitap",
  film: "Film",
  dizi: "Dizi",
  anime: "Anime",
  yazi: "Yazı",
};

interface CollectionItemCardProps {
  item: CollectionDetailItem;
  onRemove: (item: CollectionDetailItem) => void;
}

export function CollectionItemCard({ item, onRemove }: CollectionItemCardProps) {
  const Icon = typeIcons[item.item_type];

  return (
    <div className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col">
      {/* Kapak */}
      <div className="aspect-cover bg-bg-elevated relative overflow-hidden">
        {item.cover_url ? (
          <Image
            src={item.cover_url}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon size={32} className="text-text-muted" />
          </div>
        )}

        {/* Tür badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-button flex items-center gap-1">
          <Icon size={12} className="text-accent-primary" />
          <span className="text-xs font-mono text-text-primary">{typeLabels[item.item_type]}</span>
        </div>

        {/* Kaldır butonu */}
        <button
          onClick={() => onRemove(item)}
          className="absolute top-2 right-2 w-6 h-6 bg-black/70 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-text-muted hover:text-status-error"
          title="Koleksiyondan kaldır"
        >
          <X size={14} />
        </button>
      </div>

      {/* İçerik */}
      <div className="p-3">
        <h3 className="text-sm font-display text-text-primary truncate" title={item.title}>
          {item.title}
        </h3>
        {item.subtitle && (
          <p className="text-xs text-text-secondary truncate mt-0.5">{item.subtitle}</p>
        )}
      </div>
    </div>
  );
}
