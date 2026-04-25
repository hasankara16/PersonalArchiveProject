"use client";

import { useState } from "react";
import { Plus, FolderOpen } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { CollectionCard } from "@/components/collections/CollectionCard";
import { CollectionFormModal } from "@/components/collections/CollectionFormModal";
import { useCollections } from "@/hooks/useCollections";

export default function CollectionsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const { data: collections = [], isLoading } = useCollections();

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <PageTitle title="Koleksiyonlar" subtitle="Kişisel arşiv koleksiyonlarınız" />
        <Button onClick={() => setFormOpen(true)} className="shrink-0 self-start sm:self-auto">
          <Plus size={16} />
          <span className="hidden sm:inline">Koleksiyon Oluştur</span>
          <span className="sm:hidden">Oluştur</span>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-bg-surface border border-border rounded-card overflow-hidden"
            >
              <div className="aspect-[4/3] bg-bg-elevated animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : collections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
            <FolderOpen size={32} className="text-text-muted" />
          </div>
          <h3 className="font-display text-lg text-text-primary mb-2">
            Henüz koleksiyon oluşturulmamış.
          </h3>
          <p className="text-sm text-text-muted mb-6 max-w-sm">
            Kitap, film, dizi, anime ve yazılarınızı koleksiyonlarda toplayın.
          </p>
          <Button onClick={() => setFormOpen(true)}>
            <Plus size={16} />
            İlk Koleksiyonu Oluştur
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {collections.map((col) => (
            <CollectionCard key={col.id} collection={col} />
          ))}
        </div>
      )}

      <CollectionFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
