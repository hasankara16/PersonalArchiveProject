"use client";

import { useState, useMemo } from "react";
import { Plus, Tv } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { SeriesCard } from "@/components/series/SeriesCard";
import { SeriesFilterPanel } from "@/components/series/SeriesFilterPanel";
import { SeriesSortBar } from "@/components/series/SeriesSortBar";
import { SeriesFormModal } from "@/components/series/SeriesFormModal";
import {
  useSeries,
  useDeleteSeries,
  type SeriesFilters,
  type SeriesSort,
} from "@/hooks/useSeries";
import { useNotification } from "@/hooks/useNotification";
import type { Series } from "@/types/app";

const PAGE_SIZE = 12;

export default function SeriesPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<SeriesFilters>({});
  const [sort, setSort] = useState<SeriesSort>({ field: "created_at", direction: "desc" });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSeries, setEditingSeries] = useState<Series | null>(null);
  const [deletingSeries, setDeletingSeries] = useState<Series | null>(null);

  const notify = useNotification();
  const deleteSeries = useDeleteSeries();

  const activeFilters = useMemo(
    () => ({ ...filters, search: search || undefined }),
    [filters, search]
  );

  const { data, isLoading } = useSeries(page, activeFilters, sort);
  const seriesList = data?.data ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  function handleFiltersChange(f: SeriesFilters) { setFilters(f); setPage(1); }
  function handleSearchChange(v: string) { setSearch(v); setPage(1); }
  function handleSortChange(s: SeriesSort) { setSort(s); setPage(1); }

  function handleEdit(series: Series) { setEditingSeries(series); setFormOpen(true); }
  function handleDelete(series: Series) { setDeletingSeries(series); }
  function handleAddNew() { setEditingSeries(null); setFormOpen(true); }

  function confirmDelete() {
    if (!deletingSeries) return;
    deleteSeries.mutate(deletingSeries.id, {
      onSuccess: () => { notify.success("Dizi silindi."); setDeletingSeries(null); },
      onError: () => notify.error("Dizi silinirken hata oluştu."),
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle title="Diziler" subtitle="Dizi arşiviniz" />
        <Button onClick={handleAddNew} className="shrink-0">
          <Plus size={16} />
          Dizi Ekle
        </Button>
      </div>

      <SeriesSortBar
        sort={sort} onSortChange={handleSortChange}
        search={search} onSearchChange={handleSearchChange}
        onToggleFilters={() => setShowFilters(!showFilters)}
        totalCount={totalCount}
      />

      <div className="flex flex-col lg:flex-row gap-6">
        <div className={`shrink-0 w-full lg:w-56 ${showFilters ? "block" : "hidden lg:block"}`}>
          <SeriesFilterPanel filters={filters} onChange={handleFiltersChange} onClose={() => setShowFilters(false)} />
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
          ) : seriesList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
                <Tv size={32} className="text-text-muted" />
              </div>
              <h3 className="font-display text-lg text-text-primary mb-2">Henüz dizi eklenmemiş</h3>
              <p className="text-sm text-text-muted mb-6 max-w-sm">
                Arşivinize ilk diziyi ekleyerek izleme yolculuğunuzu kaydetmeye başlayın.
              </p>
              <Button onClick={handleAddNew}>
                <Plus size={16} />
                İlk Diziyi Ekle
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {seriesList.map((series) => (
                  <SeriesCard key={series.id} series={series} onEdit={handleEdit} onDelete={handleDelete} />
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

      <SeriesFormModal
        isOpen={formOpen}
        onClose={() => { setFormOpen(false); setEditingSeries(null); }}
        series={editingSeries}
      />

      <ConfirmModal
        isOpen={!!deletingSeries}
        onClose={() => setDeletingSeries(null)}
        onConfirm={confirmDelete}
        title="Diziyi Sil"
        message={`"${deletingSeries?.title}" dizisini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        isLoading={deleteSeries.isPending}
      />
    </div>
  );
}
