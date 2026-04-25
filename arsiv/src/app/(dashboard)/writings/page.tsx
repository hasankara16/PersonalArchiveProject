"use client";

import { useState, useMemo } from "react";
import { Plus, PenLine } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { WritingCard } from "@/components/writings/WritingCard";
import { WritingFilterPanel } from "@/components/writings/WritingFilterPanel";
import { WritingSortBar } from "@/components/writings/WritingSortBar";
import { WritingFormModal } from "@/components/writings/WritingFormModal";
import { WritingReadModal } from "@/components/writings/WritingReadModal";
import {
  useWritings,
  useDeleteWriting,
  type WritingFilters,
  type WritingSort,
} from "@/hooks/useWritings";
import { useNotification } from "@/hooks/useNotification";
import type { Writing } from "@/types/app";

const PAGE_SIZE = 12;

export default function WritingsPage() {
  // State
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<WritingFilters>({});
  const [sort, setSort] = useState<WritingSort>({
    field: "created_at",
    direction: "desc",
  });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingWriting, setEditingWriting] = useState<Writing | null>(null);
  const [deletingWriting, setDeletingWriting] = useState<Writing | null>(null);
  const [readingWriting, setReadingWriting] = useState<Writing | null>(null);

  const notify = useNotification();
  const deleteWriting = useDeleteWriting();

  const activeFilters = useMemo(
    () => ({ ...filters, search: search || undefined }),
    [filters, search]
  );

  const { data, isLoading } = useWritings(page, activeFilters, sort);
  const writings = data?.data ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  function handleFiltersChange(newFilters: WritingFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleSortChange(newSort: WritingSort) {
    setSort(newSort);
    setPage(1);
  }

  function handleEdit(writing: Writing) {
    setEditingWriting(writing);
    setFormOpen(true);
  }

  function handleDelete(writing: Writing) {
    setDeletingWriting(writing);
  }

  function handleRead(writing: Writing) {
    setReadingWriting(writing);
  }

  function confirmDelete() {
    if (!deletingWriting) return;
    deleteWriting.mutate(deletingWriting.id, {
      onSuccess: () => {
        notify.success("Yazı silindi.");
        setDeletingWriting(null);
      },
      onError: () => notify.error("Yazı silinirken hata oluştu."),
    });
  }

  function handleAddNew() {
    setEditingWriting(null);
    setFormOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle title="Yazılar" subtitle="Blog yazılarınız" />
        <Button onClick={handleAddNew} className="shrink-0">
          <Plus size={16} />
          Yazı Ekle
        </Button>
      </div>

      <WritingSortBar
        sort={sort}
        onSortChange={handleSortChange}
        search={search}
        onSearchChange={handleSearchChange}
        onToggleFilters={() => setShowFilters(!showFilters)}
        totalCount={totalCount}
      />

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filtre paneli */}
        <div
          className={`shrink-0 w-full lg:w-56 ${
            showFilters ? "block" : "hidden lg:block"
          }`}
        >
          <WritingFilterPanel
            filters={filters}
            onChange={handleFiltersChange}
            onClose={() => setShowFilters(false)}
          />
        </div>

        {/* Ana içerik */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-bg-surface border border-border rounded-card overflow-hidden"
                >
                  <div className="aspect-video bg-bg-elevated animate-pulse" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2" />
                    <div className="h-3 bg-bg-elevated rounded animate-pulse w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : writings.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
                <PenLine size={32} className="text-text-muted" />
              </div>
              <h3 className="font-display text-lg text-text-primary mb-2">
                Henüz yazı eklenmemiş
              </h3>
              <p className="text-sm text-text-muted mb-6 max-w-sm">
                Düşüncelerinizi, eleştirilerinizi ve notlarınızı yazarak
                arşivinize ekleyin.
              </p>
              <Button onClick={handleAddNew}>
                <Plus size={16} />
                İlk Yazıyı Oluştur
              </Button>
            </div>
          ) : (
            <>
              {/* Grid — 2 sütun (docs: "grid (2 sütun)") */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {writings.map((writing) => (
                  <WritingCard
                    key={writing.id}
                    writing={writing}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onRead={handleRead}
                  />
                ))}
              </div>

              {/* Pagination */}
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
                    .filter((p) => {
                      if (p === 1 || p === totalPages) return true;
                      if (Math.abs(p - page) <= 1) return true;
                      return false;
                    })
                    .reduce<(number | "ellipsis")[]>((acc, p, i, arr) => {
                      if (i > 0 && p - (arr[i - 1] as number) > 1) {
                        acc.push("ellipsis");
                      }
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, i) =>
                      item === "ellipsis" ? (
                        <span
                          key={`e-${i}`}
                          className="px-2 text-text-muted text-sm"
                        >
                          …
                        </span>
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

      {/* Form Modal */}
      <WritingFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingWriting(null);
        }}
        writing={editingWriting}
      />

      {/* Reading Modal */}
      <WritingReadModal
        isOpen={!!readingWriting}
        onClose={() => setReadingWriting(null)}
        writing={readingWriting}
      />

      {/* Silme onay modal */}
      <ConfirmModal
        isOpen={!!deletingWriting}
        onClose={() => setDeletingWriting(null)}
        onConfirm={confirmDelete}
        title="Yazıyı Sil"
        message={`"${deletingWriting?.title}" yazısını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        isLoading={deleteWriting.isPending}
      />
    </div>
  );
}
