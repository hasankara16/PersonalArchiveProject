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
import { seriesSchema, type SeriesFormData } from "@/lib/validations/series";
import { SERIES_GENRES } from "@/types/app";
import type { Series } from "@/types/app";
import { useCreateSeries, useUpdateSeries } from "@/hooks/useSeries";
import { useNotification } from "@/hooks/useNotification";
import { generateRatingOptions, toNullableNumber, toNullableInt, toIntWithFallback } from "@/lib/utils";

interface SeriesFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  series?: Series | null;
}

const statusOptions = [
  { value: "sirda", label: "Sırada" },
  { value: "izleniyor", label: "İzleniyor" },
  { value: "izlendi", label: "İzlendi" },
] as const;

const ratingOptions = generateRatingOptions();

export function SeriesFormModal({ isOpen, onClose, series }: SeriesFormModalProps) {
  const isEditing = !!series;
  const createSeries = useCreateSeries();
  const updateSeries = useUpdateSeries();
  const notify = useNotification();

  const {
    register, handleSubmit, reset, watch, setValue,
    formState: { errors },
  } = useForm<SeriesFormData>({
    resolver: zodResolver(seriesSchema),
    shouldFocusError: false,
    defaultValues: {
      title: "",
      creator: null,
      cover_url: "",
      genres: [],
      release_year: null,
      total_seasons: null,
      current_season: 1,
      current_episode: 1,
      episodes_per_season: null,
      status: "sirda",
      started_at: null,
      finished_at: null,
      rating: null,
      notes: null,
    },
  });

  useEffect(() => {
    if (isOpen && series) {
      reset({
        title: series.title,
        creator: series.creator,
        cover_url: series.cover_url ?? "",
        genres: series.genres,
        release_year: series.release_year,
        total_seasons: series.total_seasons,
        current_season: series.current_season,
        current_episode: series.current_episode,
        episodes_per_season: series.episodes_per_season,
        status: series.status,
        started_at: series.started_at?.split("T")[0] ?? null,
        finished_at: series.finished_at?.split("T")[0] ?? null,
        rating: series.rating,
        notes: series.notes,
      });
    } else if (isOpen) {
      reset({
        title: "",
        creator: null,
        cover_url: "",
        genres: [],
        release_year: null,
        total_seasons: null,
        current_season: 1,
        current_episode: 1,
        status: "sirda",
        started_at: null,
        finished_at: null,
        rating: null,
        notes: null,
      });
    }
  }, [isOpen, series, reset]);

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

  function onSubmit(data: SeriesFormData) {
    if (isEditing && series) {
      updateSeries.mutate(
        { ...data, id: series.id },
        {
          onSuccess: () => { notify.success("Dizi güncellendi."); onClose(); },
          onError: () => notify.error("Dizi güncellenirken hata oluştu."),
        }
      );
    } else {
      createSeries.mutate(data, {
        onSuccess: () => { notify.success("Dizi eklendi."); onClose(); },
        onError: () => notify.error("Dizi eklenirken hata oluştu."),
      });
    }
  }

  const isPending = createSeries.isPending || updateSeries.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Dizi Düzenle" : "Dizi Ekle"}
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
                {isEditing ? "Dizi bilgilerini güncelleyin." : "Dizi dünyasındaki yeni keşfinizi ölümsüzleştirin."}
              </p>
            </div>

            <Input label="Dizi Adı" id="title" placeholder="Örn: Breaking Bad" error={errors.title?.message} {...register("title")} />
            <Input label="Yapımcı" id="creator" placeholder="Örn: Vince Gilligan" error={errors.creator?.message} {...register("creator")} />

            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">Tür</label>
              <div className="flex flex-wrap gap-1.5">
                {SERIES_GENRES.map((genre) => {
                  const isSelected = selectedGenres?.includes(genre);
                  return (
                    <button
                      key={genre} type="button" onClick={() => toggleGenre(genre)}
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

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Çıkış Yılı" id="release_year" type="number" placeholder="2008"
                error={errors.release_year?.message}
                {...register("release_year", { setValueAs: toNullableInt })}
              />
              <Input
                label="Toplam Sezon" id="total_seasons" type="number" min={1} placeholder="5"
                error={errors.total_seasons?.message}
                {...register("total_seasons", { setValueAs: toNullableInt })}
              />
              <Input
                label="Mevcut Sezon" id="current_season" type="number" min={1} placeholder="1"
                error={errors.current_season?.message}
                {...register("current_season", { setValueAs: (v) => toIntWithFallback(v, 1) })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Sezondaki Bölüm" id="episodes_per_season" type="number" min={1} placeholder="10"
                error={errors.episodes_per_season?.message}
                {...register("episodes_per_season", { setValueAs: toNullableInt })}
              />
              <Input
                label="Mevcut Bölüm" id="current_episode" type="number" min={1} placeholder="1"
                error={errors.current_episode?.message}
                {...register("current_episode", { setValueAs: (v) => toIntWithFallback(v, 1) })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input label="Başlama Tarihi" id="started_at" type="date" error={errors.started_at?.message} {...register("started_at")} />
              <Input label="Bitirme Tarihi" id="finished_at" type="date" error={errors.finished_at?.message} {...register("finished_at")} />
            </div>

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
