"use client";

import Image from "next/image";
import Link from "next/link";
import { FolderOpen } from "lucide-react";
import type { CollectionWithCounts, CollectionItemType } from "@/types/app";

const typeLabels: Record<CollectionItemType, { singular: string; plural: string }> = {
  kitap: { singular: "Kitap", plural: "Kitap" },
  film: { singular: "Film", plural: "Film" },
  dizi: { singular: "Dizi", plural: "Dizi" },
  anime: { singular: "Anime", plural: "Anime" },
  yazi: { singular: "Yazı", plural: "Yazı" },
};

interface CollectionCardProps {
  collection: CollectionWithCounts;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  const covers = collection.cover_urls;
  const totalItems = Object.values(collection.item_counts).reduce((a, b) => a + b, 0);

  // Sayıları özet metin haline getir
  const countParts = (Object.entries(collection.item_counts) as [CollectionItemType, number][])
    .filter(([, count]) => count > 0)
    .map(([type, count]) => `${count} ${typeLabels[type].plural}`);

  const countText = countParts.join(", ") || "Boş koleksiyon";

  return (
    <Link
      href={`/collections/${collection.id}`}
      className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col"
    >
      {/* Kapak mozaik grid */}
      <div className="aspect-[4/3] bg-bg-elevated relative overflow-hidden">
        {covers.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <FolderOpen size={40} className="text-text-muted" />
          </div>
        ) : covers.length === 1 ? (
          <Image
            src={covers[0]}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        ) : covers.length === 2 ? (
          <div className="grid grid-cols-2 h-full">
            {covers.map((url, i) => (
              <div key={i} className="relative overflow-hidden">
                <Image src={url} alt="" fill sizes="25vw" className="object-cover" />
              </div>
            ))}
          </div>
        ) : covers.length === 3 ? (
          <div className="grid grid-cols-2 h-full">
            <div className="relative overflow-hidden">
              <Image src={covers[0]} alt="" fill sizes="25vw" className="object-cover" />
            </div>
            <div className="grid grid-rows-2 h-full">
              {covers.slice(1, 3).map((url, i) => (
                <div key={i} className="relative overflow-hidden">
                  <Image src={url} alt="" fill sizes="15vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        ) : covers.length === 4 ? (
          <div className="grid grid-cols-2 grid-rows-2 h-full">
            {covers.slice(0, 4).map((url, i) => (
              <div key={i} className="relative overflow-hidden">
                <Image src={url} alt="" fill sizes="15vw" className="object-cover" />
              </div>
            ))}
          </div>
        ) : (
          /* 5-6 kapak: 3x2 grid */
          <div className="grid grid-cols-3 grid-rows-2 h-full">
            {covers.slice(0, 6).map((url, i) => (
              <div key={i} className="relative overflow-hidden">
                <Image src={url} alt="" fill sizes="12vw" className="object-cover" />
              </div>
            ))}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />

        {/* Toplam öğe badge */}
        {totalItems > 0 && (
          <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-button">
            <span className="text-xs font-mono text-text-primary">{totalItems}</span>
          </div>
        )}
      </div>

      {/* İçerik */}
      <div className="p-3">
        <h3 className="text-base font-display text-text-primary truncate group-hover:text-accent-primary transition-colors">
          {collection.name}
        </h3>
        <p className="text-xs text-text-secondary mt-1 truncate">{countText}</p>
      </div>
    </Link>
  );
}
