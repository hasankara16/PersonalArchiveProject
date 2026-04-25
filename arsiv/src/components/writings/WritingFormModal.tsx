"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Link as LinkIcon, Eye, PenLine } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { writingSchema, type WritingFormData } from "@/lib/validations/writing";
import { WRITING_CATEGORIES } from "@/types/app";
import type { Writing } from "@/types/app";
import { useCreateWriting, useUpdateWriting } from "@/hooks/useWritings";
import { useNotification } from "@/hooks/useNotification";
import { estimateReadingTime } from "@/lib/utils";
import { MarkdownPreview } from "@/components/writings/MarkdownPreview";

interface WritingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  writing?: Writing | null;
}

const statusOptions = [
  { value: "taslak", label: "Taslak" },
  { value: "yayinda", label: "Yayında" },
] as const;

export function WritingFormModal({ isOpen, onClose, writing }: WritingFormModalProps) {
  const isEditing = !!writing;
  const createWriting = useCreateWriting();
  const updateWriting = useUpdateWriting();
  const notify = useNotification();
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<WritingFormData>({
    resolver: zodResolver(writingSchema),
    defaultValues: {
      title: "",
      category: null,
      cover_url: "",
      content: "",
      status: "taslak",
    },
  });

  useEffect(() => {
    if (isOpen && writing) {
      reset({
        title: writing.title,
        category: writing.category,
        cover_url: writing.cover_url ?? "",
        content: writing.content,
        status: writing.status,
      });
    } else if (isOpen) {
      reset({
        title: "",
        category: null,
        cover_url: "",
        content: "",
        status: "taslak",
      });
    }
    setEditorTab("write");
  }, [isOpen, writing, reset]);

  const coverUrl = watch("cover_url");
  const currentStatus = watch("status");
  const contentValue = watch("content");
  const readingTime = estimateReadingTime(contentValue || "");

  function onSubmit(data: WritingFormData) {
    if (isEditing && writing) {
      updateWriting.mutate(
        { ...data, id: writing.id },
        {
          onSuccess: () => {
            notify.success("Yazı güncellendi.");
            onClose();
          },
          onError: () => notify.error("Yazı güncellenirken hata oluştu."),
        }
      );
    } else {
      createWriting.mutate(data, {
        onSuccess: () => {
          notify.success("Yazı eklendi.");
          onClose();
        },
        onError: () => notify.error("Yazı eklenirken hata oluştu."),
      });
    }
  }

  function handleSaveAsDraft() {
    const data = watch();
    const payload = { ...data, status: "taslak" as const };
    if (isEditing && writing) {
      updateWriting.mutate(
        { ...payload, id: writing.id },
        {
          onSuccess: () => {
            notify.success("Taslak kaydedildi.");
            onClose();
          },
          onError: () => notify.error("Taslak kaydedilirken hata oluştu."),
        }
      );
    } else {
      createWriting.mutate(payload, {
        onSuccess: () => {
          notify.success("Taslak kaydedildi.");
          onClose();
        },
        onError: () => notify.error("Taslak kaydedilirken hata oluştu."),
      });
    }
  }

  const isPending = createWriting.isPending || updateWriting.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Yazıyı Düzenle" : "Yeni Yazı"}
      className="max-w-[920px]"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col md:flex-row gap-6">
          {/* ===== Sol: Kapak + Durum + Kategori ===== */}
          <div className="shrink-0 w-full md:w-[220px] bg-bg-surface rounded-card p-4 space-y-5 border border-border/40">
            {/* Kapak Görseli */}
            <div>
              <div className="aspect-video w-full bg-bg-base border border-dashed border-border/60 rounded-card overflow-hidden relative">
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
                      Önerilen oran 16:9
                    </span>
                  </div>
                )}
              </div>

              {/* Kapak URL */}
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

            {/* Kategori */}
            <div>
              <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
                Kategori
              </label>
              <select
                {...register("category")}
                className="w-full px-2.5 py-2 text-sm bg-bg-base border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
              >
                <option value="">Seçiniz</option>
                {WRITING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Okuma süresi */}
            {contentValue && contentValue.length > 0 && (
              <div className="text-xs text-text-muted font-mono">
                ~{readingTime} dk okuma süresi
              </div>
            )}
          </div>

          {/* ===== Sağ: Form Alanları ===== */}
          <div className="flex-1 min-w-0 bg-bg-surface rounded-card p-5 border border-border/40 space-y-5">
            {/* Başlık */}
            <div>
              <h3 className="font-display text-base italic text-text-primary mb-1">
                İçerik Detayları
              </h3>
              <p className="text-xs text-text-muted mb-4">
                {isEditing
                  ? "Yazınızı güncelleyin."
                  : "Düşüncelerinizi ölümsüzleştirin."}
              </p>
            </div>

            <Input
              label="Başlık"
              id="title"
              placeholder="Örn: Minimalizm Üzerine Düşünceler"
              error={errors.title?.message}
              {...register("title")}
            />

            {/* Markdown Editör */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider">
                  İçerik (Markdown)
                </label>
                <div className="flex items-center border border-border rounded-button overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setEditorTab("write")}
                    className={`flex items-center gap-1.5 px-3 py-1 text-xs transition-colors ${
                      editorTab === "write"
                        ? "bg-accent-primary text-text-inverse"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                  >
                    <PenLine size={12} />
                    Yaz
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorTab("preview")}
                    className={`flex items-center gap-1.5 px-3 py-1 text-xs transition-colors ${
                      editorTab === "preview"
                        ? "bg-accent-primary text-text-inverse"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                  >
                    <Eye size={12} />
                    Önizle
                  </button>
                </div>
              </div>

              {editorTab === "write" ? (
                <div>
                  <textarea
                    placeholder="Markdown ile yazınızı buraya yazın...&#10;&#10;# Başlık&#10;## Alt başlık&#10;&#10;**Kalın**, *italik*, ~~üstü çizili~~&#10;&#10;- Liste öğesi&#10;- Liste öğesi&#10;&#10;> Alıntı"
                    className="w-full min-h-[280px] px-3 py-2.5 text-sm bg-bg-base border border-border rounded-card text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary resize-y font-mono leading-relaxed"
                    {...register("content")}
                  />
                  {errors.content && (
                    <p className="text-xs text-status-error mt-1">
                      {errors.content.message}
                    </p>
                  )}
                </div>
              ) : (
                <div className="w-full min-h-[280px] px-4 py-3 bg-bg-base border border-border rounded-card overflow-y-auto">
                  {contentValue ? (
                    <MarkdownPreview content={contentValue} />
                  ) : (
                    <p className="text-sm text-text-muted italic">
                      Henüz içerik yazılmadı...
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Aksiyonlar */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <Button
                type="button"
                variant="ghost"
                onClick={handleSaveAsDraft}
                disabled={isPending}
              >
                Taslak Kaydet
              </Button>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  disabled={isPending}
                >
                  Vazgeç
                </Button>
                <Button type="submit" isLoading={isPending}>
                  {isEditing ? "Güncelle" : "Kaydet"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
