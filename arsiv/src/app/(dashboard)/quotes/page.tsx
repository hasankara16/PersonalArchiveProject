"use client";

import { useState, useMemo } from "react";
import { Plus, Quote as QuoteIcon } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { QuoteCard } from "@/components/quotes/QuoteCard";
import { QuoteFilterPanel } from "@/components/quotes/QuoteFilterPanel";
import { QuoteSortBar } from "@/components/quotes/QuoteSortBar";
import { QuoteFormModal } from "@/components/quotes/QuoteFormModal";
import {
  useQuotes,
  useDeleteQuote,
  useQuoteSourceCovers,
  type QuoteFilters,
  type QuoteSort,
} from "@/hooks/useQuotes";
import { useNotification } from "@/hooks/useNotification";
import type { Quote } from "@/types/app";

const PAGE_SIZE = 12;

export default function QuotesPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<QuoteFilters>({});
  const [sort, setSort] = useState<QuoteSort>({
    field: "created_at",
    direction: "desc",
  });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [deletingQuote, setDeletingQuote] = useState<Quote | null>(null);

  const notify = useNotification();
  const deleteQuote = useDeleteQuote();

  const activeFilters = useMemo(
    () => ({ ...filters, search: search || undefined }),
    [filters, search]
  );

  const { data, isLoading } = useQuotes(page, activeFilters, sort);
  const quotes = data?.data ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const { data: covers } = useQuoteSourceCovers(quotes);

  function handleFiltersChange(newFilters: QuoteFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleSortChange(newSort: QuoteSort) {
    setSort(newSort);
    setPage(1);
  }

  function handleEdit(quote: Quote) {
    setEditingQuote(quote);
    setFormOpen(true);
  }

  function handleDelete(quote: Quote) {
    setDeletingQuote(quote);
  }

  function confirmDelete() {
    if (!deletingQuote) return;
    deleteQuote.mutate(deletingQuote.id, {
      onSuccess: () => {
        notify.success("Alıntı silindi.");
        setDeletingQuote(null);
      },
      onError: () => notify.error("Alıntı silinirken hata oluştu."),
    });
  }

  function handleAddNew() {
    setEditingQuote(null);
    setFormOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle title="Alıntılar" subtitle="Favori alıntılarınız" />
        <Button onClick={handleAddNew} className="shrink-0">
          <Plus size={16} />
          Alıntı Ekle
        </Button>
      </div>

      <QuoteSortBar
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
          <QuoteFilterPanel
            filters={filters}
            onChange={handleFiltersChange}
            onClose={() => setShowFilters(false)}
          />
        </div>

        {/* Ana icerik */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-bg-surface border border-border rounded-card p-5 flex gap-5"
                >
                  <div className="shrink-0 w-24 aspect-cover bg-bg-elevated rounded-sm animate-pulse" />
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-full" />
                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : quotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
                <QuoteIcon size={32} className="text-text-muted" />
              </div>
              <h3 className="font-display text-lg text-text-primary mb-2">
                Henüz alıntı eklenmemiş.
              </h3>
              <p className="text-sm text-text-muted mb-6 max-w-sm">
                Kitaplardan, filmlerden, dizilerden ve animelerden favori
                alıntılarınızı kaydedin.
              </p>
              <Button onClick={handleAddNew}>
                <Plus size={16} />
                İlk Alıntıyı Ekle
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4">
                {quotes.map((quote) => (
                  <QuoteCard
                    key={quote.id}
                    quote={quote}
                    coverUrl={covers?.[`${quote.source_type}:${quote.source_id}`]}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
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
                          ...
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
      <QuoteFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingQuote(null);
        }}
        quote={editingQuote}
      />

      {/* Silme onay modal */}
      <ConfirmModal
        isOpen={!!deletingQuote}
        onClose={() => setDeletingQuote(null)}
        onConfirm={confirmDelete}
        title="Alıntıyı Sil"
        message={`Bu alıntıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        isLoading={deleteQuote.isPending}
      />
    </div>
  );
}
