"use client";

import { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  BookOpen,
  Film,
  Tv,
  Sparkles,
  PenLine,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CollectionItemCard } from "@/components/collections/CollectionItemCard";
import { CollectionFormModal } from "@/components/collections/CollectionFormModal";
import { AddToCollectionModal } from "@/components/collections/AddToCollectionModal";
import {
  useCollection,
  useCollectionItems,
  useDeleteCollection,
  useRemoveFromCollection,
  type CollectionDetailItem,
} from "@/hooks/useCollections";
import { useNotification } from "@/hooks/useNotification";
import { cn } from "@/lib/utils";
import type { CollectionItemType } from "@/types/app";

const filterTabs: { type: CollectionItemType | "all"; label: string; icon: typeof BookOpen }[] = [
  { type: "all", label: "Tümü", icon: FolderOpen },
  { type: "kitap", label: "Kitaplar", icon: BookOpen },
  { type: "film", label: "Filmler", icon: Film },
  { type: "dizi", label: "Diziler", icon: Tv },
  { type: "anime", label: "Animeler", icon: Sparkles },
  { type: "yazi", label: "Yazılar", icon: PenLine },
];

export default function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const notify = useNotification();

  const [activeFilter, setActiveFilter] = useState<CollectionItemType | "all">("all");
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [removingItem, setRemovingItem] = useState<CollectionDetailItem | null>(null);

  const { data: collection, isLoading: loadingCollection } = useCollection(id);
  const { data: items = [], isLoading: loadingItems } = useCollectionItems(id);
  const deleteCollection = useDeleteCollection();
  const removeItem = useRemoveFromCollection();

  const existingItemIds = useMemo(
    () => new Set(items.map((item) => item.item_id)),
    [items]
  );

  const filtered = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.item_type === activeFilter);
  }, [items, activeFilter]);

  function handleDeleteCollection() {
    deleteCollection.mutate(id, {
      onSuccess: () => {
        notify.success("Koleksiyon silindi.");
        router.push("/collections");
      },
      onError: () => notify.error("Koleksiyon silinirken hata oluştu."),
    });
  }

  function handleRemoveItem() {
    if (!removingItem) return;
    removeItem.mutate(
      { collectionItemId: removingItem.collection_item_id, collectionId: id },
      {
        onSuccess: () => {
          notify.success("Öğe koleksiyondan kaldırıldı.");
          setRemovingItem(null);
        },
        onError: () => notify.error("Öğe kaldırılırken hata oluştu."),
      }
    );
  }

  if (loadingCollection) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-bg-elevated rounded animate-pulse w-48" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-bg-surface border border-border rounded-card overflow-hidden">
              <div className="aspect-cover bg-bg-elevated animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-bg-elevated rounded animate-pulse w-3/4" />
                <div className="h-2.5 bg-bg-elevated rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FolderOpen size={48} className="text-text-muted mb-4" />
        <h2 className="font-display text-lg text-text-primary mb-2">Koleksiyon bulunamadı</h2>
        <Button variant="secondary" onClick={() => router.push("/collections")}>
          <ArrowLeft size={16} />
          Koleksiyonlara Dön
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <button
            onClick={() => router.push("/collections")}
            className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors mb-3"
          >
            <ArrowLeft size={14} />
            Koleksiyonlar
          </button>
          <h1 className="font-display text-3xl text-text-primary">{collection.name}</h1>
          <div className="w-12 h-px bg-accent-primary mt-2" />
          <p className="text-sm text-text-secondary mt-3">
            {items.length} öğe
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setAddOpen(true)}>
            <Plus size={16} />
            Öğe Ekle
          </Button>
          <button
            onClick={() => setEditOpen(true)}
            className="p-2 rounded-button text-text-secondary hover:text-accent-primary hover:bg-bg-subtle transition-colors"
            title="Koleksiyonu düzenle"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="p-2 rounded-button text-text-secondary hover:text-status-error hover:bg-bg-subtle transition-colors"
            title="Koleksiyonu sil"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Filtre tabları */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.type}
            onClick={() => setActiveFilter(tab.type)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-button whitespace-nowrap transition-colors",
              activeFilter === tab.type
                ? "bg-accent-primary text-text-inverse"
                : "bg-bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-bg-subtle"
            )}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Öğeler */}
      {loadingItems ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-bg-surface border border-border rounded-card overflow-hidden">
              <div className="aspect-cover bg-bg-elevated animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-bg-elevated rounded animate-pulse w-3/4" />
                <div className="h-2.5 bg-bg-elevated rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
            <FolderOpen size={32} className="text-text-muted" />
          </div>
          <h3 className="font-display text-lg text-text-primary mb-2">
            {items.length === 0 ? "Koleksiyon boş" : "Bu filtrede öğe yok"}
          </h3>
          <p className="text-sm text-text-muted mb-6 max-w-sm">
            {items.length === 0
              ? "Arşivinizdeki kitap, film, dizi, anime ve yazılarınızı bu koleksiyona ekleyin."
              : "Farklı bir filtre seçin veya yeni öğeler ekleyin."}
          </p>
          {items.length === 0 && (
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} />
              Öğe Ekle
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((item) => (
            <CollectionItemCard
              key={item.collection_item_id}
              item={item}
              onRemove={setRemovingItem}
            />
          ))}
        </div>
      )}

      {/* Modaller */}
      <CollectionFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        collection={collection}
      />

      <AddToCollectionModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        collectionId={id}
        existingItemIds={existingItemIds}
      />

      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteCollection}
        title="Koleksiyonu Sil"
        message="Bu koleksiyonu silmek istediğinizden emin misiniz? Koleksiyondaki öğeler arşivinizden silinmez, yalnızca koleksiyon kaldırılır."
        isLoading={deleteCollection.isPending}
      />

      <ConfirmModal
        isOpen={!!removingItem}
        onClose={() => setRemovingItem(null)}
        onConfirm={handleRemoveItem}
        title="Öğeyi Kaldır"
        message={`"${removingItem?.title}" öğesini bu koleksiyondan kaldırmak istediğinizden emin misiniz?`}
        confirmText="Kaldır"
        isLoading={removeItem.isPending}
      />
    </div>
  );
}
