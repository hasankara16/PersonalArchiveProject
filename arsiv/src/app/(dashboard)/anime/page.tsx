"use client";

import { useState, useMemo } from "react";
import { Plus, Sparkles } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { AnimeCard } from "@/components/anime/AnimeCard";
import { AnimeFilterPanel } from "@/components/anime/AnimeFilterPanel";
import { AnimeSortBar } from "@/components/anime/AnimeSortBar";
import { AnimeFormModal } from "@/components/anime/AnimeFormModal";
import {
  useAnime,
  useDeleteAnime,
  type AnimeFilters,
  type AnimeSort,
} from "@/hooks/useAnime";
import { useNotification } from "@/hooks/useNotification";
import type { Anime } from "@/types/app";

const PAGE_SIZE = 12;

export default function AnimePage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<AnimeFilters>({});
  const [sort, setSort] = useState<AnimeSort>({ field: "created_at", direction: "desc" });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState<Anime | null>(null);
  const [deletingAnime, setDeletingAnime] = useState<Anime | null>(null);

  const notify = useNotification();
  const deleteAnime = useDeleteAnime();

  const activeFilters = useMemo(
    () => ({ ...filters, search: search || undefined }),
    [filters, search]
  );

  const { data, isLoading } = useAnime(page, activeFilters, sort);
  const animeList = data?.data ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  function handleFiltersChange(f: AnimeFilters) { setFilters(f); setPage(1); }
  function handleSearchChange(v: string) { setSearch(v); setPage(1); }
  function handleSortChange(s: AnimeSort) { setSort(s); setPage(1); }

  function handleEdit(anime: Anime) { setEditingAnime(anime); setFormOpen(true); }
  function handleDelete(anime: Anime) { setDeletingAnime(anime); }
  function handleAddNew() { setEditingAnime(null); setFormOpen(true); }

  function confirmDelete() {
    if (!deletingAnime) return;
    deleteAnime.mutate(deletingAnime.id, {
      onSuccess: () => { notify.success("Anime silindi."); setDeletingAnime(null); },
      onError: () => notify.error("Anime silinirken hata oluştu."),
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle title="Animeler" subtitle="Anime arşiviniz" />
        <Button onClick={handleAddNew} className="shrink-0">
          <Plus size={16} />
          Anime Ekle
        </Button>
      </div>

      <AnimeSortBar
        sort={sort} onSortChange={handleSortChange}
        search={search} onSearchChange={handleSearchChange}
        onToggleFilters={() => setShowFilters(!showFilters)}
        totalCount={totalCount}
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <div className={`shrink-0 w-full lg:w-56 ${showFilters ? "block" : "hidden lg:block"}`}>
          <AnimeFilterPanel filters={filters} onChange={handleFiltersChange} onClose={() => setShowFilters(false)} />
        </div>

        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-bg-surface border border-border rounded-card overflow-hidden">
                  <div className="aspect-cover bg-bg-elevated animate-pulse" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : animeList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
                <Sparkles size={32} className="text-text-muted" />
              </div>
              <h3 className="font-display text-lg text-text-primary mb-2">Henüz anime eklenmemiş</h3>
              <p className="text-sm text-text-muted mb-6 max-w-sm">
                Arşivinize ilk animeyi ekleyerek izleme yolculuğunuzu kaydetmeye başlayın.
              </p>
              <Button onClick={handleAddNew}>
                <Plus size={16} />
                İlk Animeyi Ekle
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {animeList.map((anime) => (
                  <AnimeCard key={anime.id} anime={anime} onEdit={handleEdit} onDelete={handleDelete} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-sm border border-border rounded-button text-text-secondary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Önceki
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .reduce<(number | "ellipsis")[]>((acc, p, i, arr) => {
                      if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("ellipsis");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, i) =>
                      item === "ellipsis" ? (
                        <span key={`e-${i}`} className="px-2 text-text-muted text-sm">…</span>
                      ) : (
                        <button
                          key={item}
                          onClick={() => setPage(item)}
                          className={`px-3 py-1.5 text-sm border rounded-button transition-colors ${
                            page === item
                              ? "bg-accent-primary text-text-inverse border-accent-primary"
                              : "border-border text-text-secondary hover:bg-bg-subtle"
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 text-sm border border-border rounded-button text-text-secondary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Sonraki
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <AnimeFormModal
        isOpen={formOpen}
        onClose={() => { setFormOpen(false); setEditingAnime(null); }}
        anime={editingAnime}
      />

      <ConfirmModal
        isOpen={!!deletingAnime}
        onClose={() => setDeletingAnime(null)}
        onConfirm={confirmDelete}
        title="Animeyi Sil"
        message={`"${deletingAnime?.title}" animesini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        isLoading={deleteAnime.isPending}
      />
    </div>
  );
}
