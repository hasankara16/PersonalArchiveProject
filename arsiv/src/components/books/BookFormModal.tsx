"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Link as LinkIcon } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { bookSchema, type BookFormData } from "@/lib/validations/book";
import { BOOK_GENRES } from "@/types/app";
import type { Book } from "@/types/app";
import { useCreateBook, useUpdateBook } from "@/hooks/useBooks";
import { useNotification } from "@/hooks/useNotification";
import { generateRatingOptions, toNullableNumber, toNullableInt, toIntWithFallback } from "@/lib/utils";

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  book?: Book | null;
}

const statusOptions = [
  { value: "sirda", label: "Sırada" },
  { value: "okunuyor", label: "Okunuyor" },
  { value: "okundu", label: "Okundu" },
] as const;

const ratingOptions = generateRatingOptions();

export function BookFormModal({ isOpen, onClose, book }: BookFormModalProps) {
  const isEditing = !!book;
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const notify = useNotification();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookFormData>({
    resolver: zodResolver(bookSchema),
    shouldFocusError: false,
    defaultValues: {
      title: "",
      author: "",
      cover_url: "",
      genres: [],
      page_count: null,
      current_page: 0,
      rating: null,
      status: "sirda",
      started_at: null,
      finished_at: null,
      notes: null,
    },
  });

  useEffect(() => {
    if (isOpen && book) {
      reset({
        title: book.title,
        author: book.author,
        cover_url: book.cover_url ?? "",
        genres: book.genres,
        page_count: book.page_count,
        current_page: book.current_page,
        rating: book.rating,
        status: book.status,
        started_at: book.started_at?.split("T")[0] ?? null,
        finished_at: book.finished_at?.split("T")[0] ?? null,
        notes: book.notes,
      });
    } else if (isOpen) {
      reset({
        title: "",
        author: "",
        cover_url: "",
        genres: [],
        page_count: null,
        current_page: 0,
        rating: null,
        status: "sirda",
        started_at: null,
        finished_at: null,
        notes: null,
      });
    }
  }, [isOpen, book, reset]);

  const selectedGenres = watch("genres");
  const coverUrl = watch("cover_url");
  const currentStatus = watch("status");

  function toggleGenre(genre: string) {
    const current = selectedGenres ?? [];
    if (current.includes(genre)) {
      setValue("genres", current.filter((g) => g !== genre));
    } else {
      setValue("genres", [...current, genre]);
    }
  }

  function onSubmit(data: BookFormData) {
    if (isEditing && book) {
      updateBook.mutate(
        { ...data, id: book.id },
        {
          onSuccess: () => {
            notify.success("Kitap güncellendi.");
            onClose();
          },
          onError: () => notify.error("Kitap güncellenirken hata oluştu."),
        }
      );
    } else {
      createBook.mutate(data, {
        onSuccess: () => {
          notify.success("Kitap eklendi.");
          onClose();
        },
        onError: (err) => {
          console.error("[BookFormModal] create error:", err);
          notify.error(`Kitap eklenirken hata: ${err?.message ?? "bilinmiyor"}`);
        },
      });
    }
  }

  const isPending = createBook.isPending || updateBook.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Kitap Düzenle" : "Kitap Ekle"}
      className="max-w-[860px]"
    >
      <form
        onSubmit={handleSubmit(onSubmit, (errs) => {
          console.warn("[BookFormModal] validation errors:", errs);
          const first = Object.entries(errs)[0];
          if (first) {
            notify.error(`Form hatası: ${first[0]} — ${first[1]?.message ?? "geçersiz"}`);
          }
        })}
      >
        <div className="flex flex-col md:flex-row gap-6">
          {/* ===== Sol: Kapak + Durum + Puan ===== */}
          <div className="shrink-0 w-full md:w-[220px] bg-bg-surface rounded-card p-4 space-y-5 border border-border/40">
            {/* Kapak Görseli */}
            <div>
              <div className="aspect-cover w-full bg-bg-base border border-dashed border-border/60 rounded-card overflow-hidden relative">
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt="Kapak önizleme"
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                    <ImagePlus size={28} className="text-text-muted" />
                    <span className="text-[10px] text-text-muted/60">
                      Önerilen oran 2:3
                    </span>
                  </div>
                )}
              </div>

              {/* Kapak URL — her zaman görünür */}
              <div className="mt-2.5">
                <div className="relative">
                  <LinkIcon
                    size={13}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted"
                  />
                  <input
                    type="text"
                    placeholder="Kapak görseli URL'si yapıştırın"
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-bg-base border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
                    {...register("cover_url")}
                  />
                </div>
                {errors.cover_url && (
                  <p className="text-[10px] text-status-error mt-1">
                    {errors.cover_url.message}
                  </p>
                )}
              </div>
            </div>

            {/* Durum — Radio Butonlar */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
                Durum
              </label>
              <div className="space-y-1.5">
                {statusOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-button cursor-pointer transition-colors border ${
                      currentStatus === opt.value
                        ? "border-accent-primary bg-accent-subtle"
                        : "border-transparent hover:bg-bg-subtle"
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        currentStatus === opt.value
                          ? "border-accent-primary"
                          : "border-text-muted"
                      }`}
                    >
                      {currentStatus === opt.value && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent-primary" />
                      )}
                    </span>
                    <input
                      type="radio"
                      value={opt.value}
                      {...register("status")}
                      className="sr-only"
                    />
                    <span className="text-sm text-text-primary">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Puan */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
                Kişisel Puan
              </label>
              <select
                {...register("rating", { setValueAs: toNullableNumber })}
                className="w-full px-2.5 py-2 text-sm bg-bg-base border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
              >
                <option value="">Seçiniz</option>
                {ratingOptions.map((r) => (
                  <option key={r} value={r}>
                    {r.toFixed(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ===== Sağ: Form Alanları ===== */}
          <div className="flex-1 min-w-0 bg-bg-surface rounded-card p-5 border border-border/40 space-y-5">
            {/* Başlık */}
            <div>
              <h3 className="font-display text-base italic text-text-primary mb-1">
                Arşiv Detayları
              </h3>
              <p className="text-xs text-text-muted mb-4">
                {isEditing
                  ? "Kitap bilgilerini güncelleyin."
                  : "Yeni keşfinizi ölümsüzleştirin."}
              </p>
            </div>

            <Input
              label="Kitap Adı"
              id="title"
              placeholder="Örn: Suç ve Ceza"
              error={errors.title?.message}
              {...register("title")}
            />

            <Input
              label="Yazar"
              id="author"
              placeholder="Örn: Fyodor Dostoyevski"
              error={errors.author?.message}
              {...register("author")}
            />

            {/* Türler */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
                Tür
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BOOK_GENRES.map((genre) => {
                  const isSelected = selectedGenres?.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenre(genre)}
                      className={`px-2.5 py-1 text-xs rounded-sm border transition-colors ${
                        isSelected
                          ? "bg-accent-primary text-text-inverse border-accent-primary"
                          : "bg-bg-base text-text-muted border-border hover:border-accent-primary/50"
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sayfa bilgileri */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Toplam Sayfa"
                id="page_count"
                type="number"
                min={1}
                placeholder="—"
                error={errors.page_count?.message}
                {...register("page_count", { setValueAs: toNullableInt })}
              />
              <Input
                label="Mevcut Sayfa"
                id="current_page"
                type="number"
                min={0}
                placeholder="0"
                error={errors.current_page?.message}
                {...register("current_page", { setValueAs: (v) => toIntWithFallback(v, 0) })}
              />
            </div>

            {/* Tarihler */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Başlama Tarihi"
                id="started_at"
                type="date"
                error={errors.started_at?.message}
                {...register("started_at")}
              />
              <Input
                label="Bitirme Tarihi"
                id="finished_at"
                type="date"
                error={errors.finished_at?.message}
                {...register("finished_at")}
              />
            </div>

            {/* Notlar */}
            <Textarea
              label="Şahsi Notlar & Eleştiri"
              id="notes"
              placeholder="Karakter gelişimi, sanat stili ve hikaye akışı hakkındaki düşünceleriniz..."
              error={errors.notes?.message}
              {...register("notes")}
            />

            {/* Aksiyonlar */}
            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isPending}
              >
                Vazgeç
              </Button>
              <Button type="submit" isLoading={isPending}>
                {isEditing ? "Güncelle" : "Arşive Kaydet"}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
