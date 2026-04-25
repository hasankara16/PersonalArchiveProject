"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Search, BookOpen, Film, Tv, Sparkles, PenLine, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { useAddMultipleToCollection } from "@/hooks/useCollections";
import { useNotification } from "@/hooks/useNotification";
import { cn } from "@/lib/utils";
import type { CollectionItemType } from "@/types/app";

interface PickableItem {
  id: string;
  title: string;
  cover_url: string | null;
  subtitle: string | null;
}

const tabs: { type: CollectionItemType; label: string; icon: typeof BookOpen }[] = [
  { type: "kitap", label: "Kitaplar", icon: BookOpen },
  { type: "film", label: "Filmler", icon: Film },
  { type: "dizi", label: "Diziler", icon: Tv },
  { type: "anime", label: "Animeler", icon: Sparkles },
  { type: "yazi", label: "Yazılar", icon: PenLine },
];

const tableMap: Record<CollectionItemType, string> = {
  kitap: "books",
  film: "movies",
  dizi: "series",
  anime: "anime",
  yazi: "writings",
};

const subtitleField: Record<CollectionItemType, string> = {
  kitap: "author",
  film: "director",
  dizi: "creator",
  anime: "studio",
  yazi: "category",
};

interface AddToCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  collectionId: string;
  existingItemIds: Set<string>;
}

export function AddToCollectionModal({
  isOpen,
  onClose,
  collectionId,
  existingItemIds,
}: AddToCollectionModalProps) {
  const [activeTab, setActiveTab] = useState<CollectionItemType>("kitap");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Map<string, CollectionItemType>>(new Map());
  const notify = useNotification();
  const addMultiple = useAddMultipleToCollection();

  // Her tab için öğeleri çek
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["collection-picker", activeTab],
    queryFn: async (): Promise<PickableItem[]> => {
      const supabase = createClient();
      const table = tableMap[activeTab];
      const subField = subtitleField[activeTab];

      const { data, error } = await supabase
        .from(table)
        .select(`id, title, cover_url, ${subField}`)
        .order("title") as { data: Record<string, unknown>[] | null; error: unknown };

      if (error) throw error;

      return (data ?? []).map((row) => ({
        id: row.id as string,
        title: row.title as string,
        cover_url: (row.cover_url as string) ?? null,
        subtitle: (row[subField] as string) ?? null,
      }));
    },
    enabled: isOpen,
  });

  const filtered = useMemo(() => {
    if (!search) return items;
    const q = search.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q)
    );
  }, [items, search]);

  function toggleItem(itemId: string) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.set(itemId, activeTab);
      }
      return next;
    });
  }

  function handleAdd() {
    if (selected.size === 0) return;

    const items = Array.from(selected.entries()).map(([id, type]) => ({
      item_type: type,
      item_id: id,
    }));

    addMultiple.mutate(
      { collectionId, items },
      {
        onSuccess: () => {
          notify.success(`${selected.size} öğe koleksiyona eklendi.`);
          setSelected(new Map());
          setSearch("");
          onClose();
        },
        onError: () => notify.error("Öğeler eklenirken hata oluştu."),
      }
    );
  }

  function handleClose() {
    setSelected(new Map());
    setSearch("");
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Koleksiyona Ekle" className="max-w-[640px]">
      {/* Tab bar */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.type}
            onClick={() => {
              setActiveTab(tab.type);
              setSearch("");
            }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-button whitespace-nowrap transition-colors",
              activeTab === tab.type
                ? "bg-accent-primary text-text-inverse"
                : "bg-bg-surface text-text-secondary hover:text-text-primary hover:bg-bg-subtle"
            )}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Arama */}
      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ara..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-bg-surface border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors"
        />
      </div>

      {/* Öğe listesi */}
      <div className="max-h-[360px] overflow-y-auto space-y-1 pr-1">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <div className="w-10 h-14 bg-bg-elevated rounded-sm animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-bg-elevated rounded animate-pulse w-3/4" />
                  <div className="h-2.5 bg-bg-elevated rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-8">Sonuç bulunamadı.</p>
        ) : (
          filtered.map((item) => {
            const isAlready = existingItemIds.has(item.id);
            const isSelected = selected.has(item.id);

            return (
              <button
                key={item.id}
                onClick={() => !isAlready && toggleItem(item.id)}
                disabled={isAlready}
                className={cn(
                  "flex items-center gap-3 w-full p-2 rounded-button text-left transition-colors",
                  isAlready
                    ? "opacity-40 cursor-not-allowed"
                    : isSelected
                    ? "bg-accent-subtle border border-accent-primary/30"
                    : "hover:bg-bg-subtle"
                )}
              >
                {/* Kapak */}
                <div className="w-10 h-14 bg-bg-elevated rounded-sm overflow-hidden shrink-0 relative">
                  {item.cover_url ? (
                    <Image
                      src={item.cover_url}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen size={14} className="text-text-muted" />
                    </div>
                  )}
                </div>

                {/* Bilgi */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{item.title}</p>
                  {item.subtitle && (
                    <p className="text-xs text-text-secondary truncate">{item.subtitle}</p>
                  )}
                </div>

                {/* Seçim durumu */}
                {isAlready ? (
                  <span className="text-xs text-text-muted shrink-0">Eklendi</span>
                ) : isSelected ? (
                  <div className="w-5 h-5 rounded-full bg-accent-primary flex items-center justify-center shrink-0">
                    <Check size={12} className="text-text-inverse" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full border border-border shrink-0" />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Alt butonlar */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        <span className="text-xs text-text-muted">
          {selected.size > 0 ? `${selected.size} öğe seçildi` : "Öğe seçin"}
        </span>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleClose}>
            İptal
          </Button>
          <Button
            onClick={handleAdd}
            disabled={selected.size === 0}
            isLoading={addMultiple.isPending}
          >
            Ekle
          </Button>
        </div>
      </div>
    </Modal>
  );
}
