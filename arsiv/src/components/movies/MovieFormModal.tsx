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
import { movieSchema, type MovieFormData } from "@/lib/validations/movie";
import { MOVIE_GENRES } from "@/types/app";
import type { Movie } from "@/types/app";
import { useCreateMovie, useUpdateMovie } from "@/hooks/useMovies";
import { useNotification } from "@/hooks/useNotification";
import { generateRatingOptions, toNullableNumber, toNullableInt } from "@/lib/utils";

interface MovieFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie?: Movie | null;
}

const statusOptions = [
  { value: "sirda", label: "Sırada" },
  { value: "izlendi", label: "İzlendi" },
] as const;

const ratingOptions = generateRatingOptions();

export function MovieFormModal({ isOpen, onClose, movie }: MovieFormModalProps) {
  const isEditing = !!movie;
  const createMovie = useCreateMovie();
  const updateMovie = useUpdateMovie();
  const notify = useNotification();

  const {
    register, handleSubmit, reset, watch, setValue,
    formState: { errors },
  } = useForm<MovieFormData>({
    resolver: zodResolver(movieSchema),
    shouldFocusError: false,
    defaultValues: {
      title: "",
      director: null,
      cover_url: "",
      genres: [],
      release_year: null,
      duration_min: null,
      watched_at: null,
      rating: null,
      status: "sirda",
      notes: null,
    },
  });

  useEffect(() => {
    if (isOpen && movie) {
      reset({
        title: movie.title,
        director: movie.director,
        cover_url: movie.cover_url ?? "",
        genres: movie.genres,
        release_year: movie.release_year,
        duration_min: movie.duration_min,
        watched_at: movie.watched_at?.split("T")[0] ?? null,
        rating: movie.rating,
        status: movie.status,
        notes: movie.notes,
      });
    } else if (isOpen) {
      reset({
        title: "",
        director: null,
        cover_url: "",
        genres: [],
        release_year: null,
        duration_min: null,
        watched_at: null,
        rating: null,
        status: "sirda",
        notes: null,
      });
    }
  }, [isOpen, movie, reset]);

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

  function onSubmit(data: MovieFormData) {
    if (isEditing && movie) {
      updateMovie.mutate(
        { ...data, id: movie.id },
        {
          onSuccess: () => { notify.success("Film güncellendi."); onClose(); },
          onError: () => notify.error("Film güncellenirken hata oluştu."),
        }
      );
    } else {
      createMovie.mutate(data, {
        onSuccess: () => { notify.success("Film eklendi."); onClose(); },
        onError: () => notify.error("Film eklenirken hata oluştu."),
      });
    }
  }

  const isPending = createMovie.isPending || updateMovie.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Film Düzenle" : "Film Ekle"}
      className="max-w-[860px]"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sol: Kapak + Durum + Puan */}
          <div className="shrink-0 w-full md:w-[220px] bg-bg-surface rounded-card p-4 space-y-5 border border-border/40">
            <div>
              <div className="aspect-cover w-full bg-bg-base border border-dashed border-border/60 rounded-card overflow-hidden relative">
                {coverUrl ? (
                  <Image src={coverUrl} alt="Kapak önizleme" fill sizes="220px" className="object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                    <ImagePlus size={28} className="text-text-muted" />
                    <span className="text-[10px] text-text-muted/60">Önerilen oran 2:3</span>
                  </div>
                )}
              </div>

              {/* Kapak URL — her zaman görünür */}
              <div className="mt-2.5">
                <div className="relative">
                  <LinkIcon size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    placeholder="Kapak görseli URL'si yapıştırın"
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-bg-base border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
                    {...register("cover_url")}
                  />
                </div>
                {errors.cover_url && (
                  <p className="text-[10px] text-status-error mt-1">{errors.cover_url.message}</p>
                )}
              </div>
            </div>

            {/* Durum */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">Durum</label>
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
                    <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      currentStatus === opt.value ? "border-accent-primary" : "border-text-muted"
                    }`}>
                      {currentStatus === opt.value && <span className="w-1.5 h-1.5 rounded-full bg-accent-primary" />}
                    </span>
                    <input type="radio" value={opt.value} {...register("status")} className="sr-only" />
                    <span className="text-sm text-text-primary">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Puan */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">Kişisel Puan</label>
              <select
                {...register("rating", { setValueAs: toNullableNumber })}
                className="w-full px-2.5 py-2 text-sm bg-bg-base border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
              >
                <option value="">Seçiniz</option>
                {ratingOptions.map((r) => (
                  <option key={r} value={r}>{r.toFixed(1)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sağ: Form Alanları */}
          <div className="flex-1 min-w-0 bg-bg-surface rounded-card p-5 border border-border/40 space-y-5">
            <div>
              <h3 className="font-display text-base italic text-text-primary mb-1">Arşiv Detayları</h3>
              <p className="text-xs text-text-muted mb-4">
                {isEditing ? "Film bilgilerini güncelleyin." : "Sinema dünyasındaki yeni keşfinizi ölümsüzleştirin."}
              </p>
            </div>

            <Input label="Film Adı" id="title" placeholder="Örn: Inception" error={errors.title?.message} {...register("title")} />
            <Input label="Yönetmen" id="director" placeholder="Örn: Christopher Nolan" error={errors.director?.message} {...register("director")} />

            {/* Türler */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">Tür</label>
              <div className="flex flex-wrap gap-1.5">
                {MOVIE_GENRES.map((genre) => {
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

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Çıkış Yılı" id="release_year" type="number" placeholder="2024"
                error={errors.release_year?.message}
                {...register("release_year", { setValueAs: toNullableInt })}
              />
              <Input
                label="Süre (dk)" id="duration_min" type="number" min={1} placeholder="148"
                error={errors.duration_min?.message}
                {...register("duration_min", { setValueAs: toNullableInt })}
              />
            </div>

            <Input
              label="İzlenme Tarihi" id="watched_at" type="date"
              error={errors.watched_at?.message}
              {...register("watched_at")}
            />

            <Textarea
              label="Şahsi Notlar & Eleştiri" id="notes"
              placeholder="Karakter gelişimi, sanat stili ve hikaye akışı hakkındaki düşünceleriniz..."
              error={errors.notes?.message}
              {...register("notes")}
            />

            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>Vazgeç</Button>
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
