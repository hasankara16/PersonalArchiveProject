"use client";

import { useState, useMemo } from "react";
import { Plus, BookOpen } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { BookCard } from "@/components/books/BookCard";
import { BookFilterPanel } from "@/components/books/BookFilterPanel";
import { BookSortBar } from "@/components/books/BookSortBar";
import { BookFormModal } from "@/components/books/BookFormModal";
import {
  useBooks,
  useDeleteBook,
  type BookFilters,
  type BookSort,
} from "@/hooks/useBooks";
import { useNotification } from "@/hooks/useNotification";
import type { Book } from "@/types/app";

const PAGE_SIZE = 12;

export default function BooksPage() {
  // State
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<BookFilters>({});
  const [sort, setSort] = useState<BookSort>({
    field: "created_at",
    direction: "desc",
  });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);

  const notify = useNotification();
  const deleteBook = useDeleteBook();

  // Arama debounce yerine doğrudan filtre objesine ekliyoruz
  const activeFilters = useMemo(
    () => ({ ...filters, search: search || undefined }),
    [filters, search]
  );

  const { data, isLoading } = useBooks(page, activeFilters, sort);
  const books = data?.data ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Filtre veya arama değiştiğinde sayfa 1'e dön
  function handleFiltersChange(newFilters: BookFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleSortChange(newSort: BookSort) {
    setSort(newSort);
    setPage(1);
  }

  function handleEdit(book: Book) {
    setEditingBook(book);
    setFormOpen(true);
  }

  function handleDelete(book: Book) {
    setDeletingBook(book);
  }

  function confirmDelete() {
    if (!deletingBook) return;
    deleteBook.mutate(deletingBook.id, {
      onSuccess: () => {
        notify.success("Kitap silindi.");
        setDeletingBook(null);
      },
      onError: () => notify.error("Kitap silinirken hata oluştu."),
    });
  }

  function handleAddNew() {
    setEditingBook(null);
    setFormOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle title="Kitaplar" subtitle="Kitap arşiviniz" />
        <Button onClick={handleAddNew} className="shrink-0">
          <Plus size={16} />
          Kitap Ekle
        </Button>
      </div>

      <BookSortBar
        sort={sort}
        onSortChange={handleSortChange}
        search={search}
        onSearchChange={handleSearchChange}
        onToggleFilters={() => setShowFilters(!showFilters)}
        totalCount={totalCount}
      />

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filtre paneli — masaüstünde her zaman görünür, mobilde toggle */}
        <div
          className={`shrink-0 w-full lg:w-56 ${
            showFilters ? "block" : "hidden lg:block"
          }`}
        >
          <BookFilterPanel
            filters={filters}
            onChange={handleFiltersChange}
            onClose={() => setShowFilters(false)}
          />
        </div>

        {/* Ana içerik */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-bg-surface border border-border rounded-card overflow-hidden"
                >
                  <div className="aspect-cover bg-bg-elevated animate-pulse" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-bg-elevated rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : books.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
                <BookOpen size={32} className="text-text-muted" />
              </div>
              <h3 className="font-display text-lg text-text-primary mb-2">
                Henüz kitap eklenmemiş
              </h3>
              <p className="text-sm text-text-muted mb-6 max-w-sm">
                Arşivinize ilk kitabınızı ekleyerek okuma yolculuğunuzu
                kaydetmeye başlayın.
              </p>
              <Button onClick={handleAddNew}>
                <Plus size={16} />
                İlk Kitabı Ekle
              </Button>
            </div>
          ) : (
            <>
              {/* Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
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
                      // İlk, son ve mevcut sayfa etrafındakileri göster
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
      <BookFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingBook(null);
        }}
        book={editingBook}
      />

      {/* Silme onay modal */}
      <ConfirmModal
        isOpen={!!deletingBook}
        onClose={() => setDeletingBook(null)}
        onConfirm={confirmDelete}
        title="Kitabı Sil"
        message={`"${deletingBook?.title}" kitabını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        isLoading={deleteBook.isPending}
      />
    </div>
  );
}
