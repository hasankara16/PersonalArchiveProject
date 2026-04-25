"use client";

import { useState } from "react";
import Image from "next/image";
import { BookOpen, Star, Minus } from "lucide-react";
import type { Book } from "@/types/app";
import { formatRating, calculateProgress } from "@/lib/utils";
import { useUpdateBookProgress } from "@/hooks/useBooks";
import { useNotification } from "@/hooks/useNotification";

const statusLabels: Record<string, string> = {
  sirda: "Sırada",
  okunuyor: "Okunuyor",
  okundu: "Okundu",
};

const statusColors: Record<string, string> = {
  sirda: "text-text-secondary",
  okunuyor: "text-accent-primary",
  okundu: "text-status-success",
};

interface BookCardProps {
  book: Book;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
}

export function BookCard({ book, onEdit, onDelete }: BookCardProps) {
  const [isUpdatingPage, setIsUpdatingPage] = useState(false);
  const [pageInput, setPageInput] = useState("");
  const updateProgress = useUpdateBookProgress();
  const notify = useNotification();

  const progress = calculateProgress(book.current_page, book.page_count);

  function handleQuickPageUpdate() {
    const page = parseInt(pageInput);
    if (isNaN(page) || page < 0) {
      notify.error("Geçerli bir sayfa numarası girin.");
      return;
    }
    if (book.page_count && page > book.page_count) {
      notify.error(`Sayfa sayısı ${book.page_count}'dan fazla olamaz.`);
      return;
    }

    updateProgress.mutate(
      { id: book.id, current_page: page },
      {
        onSuccess: () => {
          setIsUpdatingPage(false);
          setPageInput("");
          notify.success("Sayfa güncellendi.");
        },
        onError: () => notify.error("Sayfa güncellenirken hata oluştu."),
      }
    );
  }

  return (
    <div className="group bg-bg-surface border border-border rounded-card overflow-hidden hover:border-accent-primary/30 transition-colors flex flex-col">
      {/* Kapak */}
      <div
        className="aspect-cover bg-bg-elevated relative overflow-hidden cursor-pointer"
        onClick={() => onEdit(book)}
      >
        {book.cover_url ? (
          <Image
            src={book.cover_url}
            alt={book.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen size={32} className="text-text-muted" />
          </div>
        )}

        {/* Puan badge */}
        {book.rating !== null && (
          <div className="absolute top-2 right-2 bg-accent-primary px-2.5 py-1 rounded-button shadow-[0_2px_8px_rgba(0,0,0,0.4)] flex items-center gap-1.5">
            <Star size={14} className="text-text-inverse fill-text-inverse" />
            <span className="text-sm font-mono font-semibold text-text-inverse">
              {formatRating(book.rating)}
            </span>
          </div>
        )}
      </div>

      {/* İçerik */}
      <div className="p-3 flex-1">
        <h3
          className="text-base font-display text-text-primary truncate cursor-pointer hover:text-accent-primary transition-colors"
          onClick={() => onEdit(book)}
          title={book.title}
        >
          {book.title}
        </h3>
        <p className="text-xs text-text-secondary truncate mt-0.5">{book.author}</p>

        <div className="flex items-center justify-between mt-2">
          <span className={`text-xs font-mono ${statusColors[book.status]}`}>
            {statusLabels[book.status]}
          </span>
          {book.genres.length > 0 && (
            <span className="text-xs text-text-secondary truncate max-w-[60%] text-right">
              {book.genres[0]}
            </span>
          )}
        </div>

        {/* İlerleme slotu — tüm statülerde aynı yükseklik */}
        {(() => {
          let leftLabel: string;
          let rightLabel: string;
          let pct: number;
          let leftClass = "text-text-secondary";
          let rightClass = "text-accent-primary";
          let barClass = "bg-accent-primary";

          if (book.status === "okunuyor") {
            pct = progress;
            leftLabel = `${book.current_page}/${book.page_count ?? "?"} sayfa`;
            rightLabel = `%${pct}`;
            if (!book.page_count) {
              barClass = "bg-accent-primary/40";
              pct = 50;
            }
          } else if (book.status === "okundu") {
            pct = 100;
            leftLabel = "Tamamlandı";
            rightLabel = book.page_count ? `${book.page_count} sayfa` : "Baştan sona";
          } else {
            pct = 0;
            leftLabel = "Rafta bekliyor.";
            rightLabel = "—";
            leftClass = "text-text-muted";
            rightClass = "text-text-muted";
          }

          return (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-mono ${leftClass}`}>{leftLabel}</span>
                <span className={`text-xs font-mono ${rightClass}`}>{rightLabel}</span>
              </div>
              <div className="w-full h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                <div
                  className={`h-full ${barClass} rounded-full transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })()}

        {/* Hızlı sayfa güncelleme (yalnız okunuyor) */}
        {book.status === "okunuyor" && (
          <div className="mt-2">
            {isUpdatingPage ? (
              <div className="flex gap-1.5 mt-2">
                <input
                  type="number"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleQuickPageUpdate()}
                  placeholder="Sayfa"
                  className="flex-1 px-2 py-1 text-xs bg-bg-elevated border border-border rounded-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
                  autoFocus
                  min={0}
                  max={book.page_count ?? undefined}
                />
                <button
                  onClick={handleQuickPageUpdate}
                  disabled={updateProgress.isPending}
                  className="px-2 py-1 text-xs bg-accent-primary text-text-inverse rounded-sm hover:bg-accent-hover disabled:opacity-50"
                >
                  Kaydet
                </button>
                <button
                  onClick={() => {
                    setIsUpdatingPage(false);
                    setPageInput("");
                  }}
                  className="px-1.5 py-1 text-xs text-text-muted hover:text-text-primary"
                  aria-label="İptal"
                >
                  <Minus size={12} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsUpdatingPage(true)}
                className="mt-2 text-xs text-text-muted hover:text-accent-primary transition-colors"
              >
                Sayfayı güncelle
              </button>
            )}
          </div>
        )}
      </div>

      {/* Alt aksiyonlar */}
      <div className="border-t border-border px-3 py-2 flex justify-end gap-2">
        <button
          onClick={() => onEdit(book)}
          className="text-xs text-text-muted hover:text-accent-primary transition-colors"
        >
          Düzenle
        </button>
        <button
          onClick={() => onDelete(book)}
          className="text-xs text-text-muted hover:text-status-error transition-colors"
        >
          Sil
        </button>
      </div>
    </div>
  );
}
