"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { quoteSchema, type QuoteFormData } from "@/lib/validations/quote";
import type { Quote, SourceType } from "@/types/app";
import {
  useCreateQuote,
  useUpdateQuote,
  useSourceSearch,
} from "@/hooks/useQuotes";
import { useNotification } from "@/hooks/useNotification";

interface QuoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  quote?: Quote | null;
}

const sourceTypeOptions: { value: SourceType; label: string }[] = [
  { value: "kitap", label: "Kitap" },
  { value: "film", label: "Film" },
  { value: "dizi", label: "Dizi" },
  { value: "anime", label: "Anime" },
];

export function QuoteFormModal({ isOpen, onClose, quote }: QuoteFormModalProps) {
  const isEditing = !!quote;
  const createQuote = useCreateQuote();
  const updateQuote = useUpdateQuote();
  const notify = useNotification();

  const [sourceType, setSourceType] = useState<SourceType | null>(null);
  const [sourceSearch, setSourceSearch] = useState("");
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      source_type: "kitap",
      source_id: "",
      source_title: "",
      content: "",
      reference: null,
    },
  });

  const { data: sources } = useSourceSearch(sourceType, sourceSearch);
  const selectedSourceTitle = watch("source_title");

  useEffect(() => {
    if (isOpen && quote) {
      reset({
        source_type: quote.source_type,
        source_id: quote.source_id,
        source_title: quote.source_title,
        content: quote.content,
        reference: quote.reference,
      });
      setSourceType(quote.source_type);
      setSourceSearch("");
    } else if (isOpen) {
      reset({
        source_type: "kitap",
        source_id: "",
        source_title: "",
        content: "",
        reference: null,
      });
      setSourceType("kitap");
      setSourceSearch("");
    }
    setShowSourceDropdown(false);
  }, [isOpen, quote, reset]);

  function handleSourceTypeChange(type: SourceType) {
    setSourceType(type);
    setValue("source_type", type);
    setValue("source_id", "");
    setValue("source_title", "");
    setSourceSearch("");
  }

  function handleSourceSelect(id: string, title: string) {
    setValue("source_id", id, { shouldValidate: true });
    setValue("source_title", title);
    setShowSourceDropdown(false);
    setSourceSearch("");
  }

  function onSubmit(data: QuoteFormData) {
    if (isEditing && quote) {
      updateQuote.mutate(
        { ...data, id: quote.id },
        {
          onSuccess: () => {
            notify.success("Alıntı güncellendi.");
            onClose();
          },
          onError: () => notify.error("Alıntı güncellenirken hata oluştu."),
        }
      );
    } else {
      createQuote.mutate(data, {
        onSuccess: () => {
          notify.success("Alıntı eklendi.");
          onClose();
        },
        onError: () => notify.error("Alıntı eklenirken hata oluştu."),
      });
    }
  }

  const isPending = createQuote.isPending || updateQuote.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Alıntıyı Düzenle" : "Yeni Alıntı"}
      className="max-w-[620px]"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Kaynak Türü */}
        <div>
          <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
            Kaynak Türü
          </label>
          <div className="grid grid-cols-4 gap-2">
            {sourceTypeOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSourceTypeChange(opt.value)}
                className={`px-3 py-2 text-sm rounded-button border transition-colors ${
                  sourceType === opt.value
                    ? "border-accent-primary bg-accent-subtle text-accent-primary"
                    : "border-border text-text-secondary hover:bg-bg-subtle"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <input type="hidden" {...register("source_type")} />
        </div>

        {/* Kaynak Seçimi */}
        <div>
          <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
            Kaynak
          </label>

          {/* Secili kaynak gostergesi */}
          {selectedSourceTitle && (
            <div className="flex items-center gap-2 mb-2 px-3 py-2 bg-accent-subtle border border-accent-primary/30 rounded-button">
              <span className="text-sm text-text-primary flex-1 truncate">
                {selectedSourceTitle}
              </span>
              <button
                type="button"
                onClick={() => {
                  setValue("source_id", "");
                  setValue("source_title", "");
                  setShowSourceDropdown(true);
                }}
                className="text-xs text-accent-primary hover:text-accent-hover transition-colors"
              >
                Değiştir
              </button>
            </div>
          )}

          {/* Kaynak arama */}
          {(!selectedSourceTitle || showSourceDropdown) && (
            <div className="relative">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="text"
                value={sourceSearch}
                onChange={(e) => {
                  setSourceSearch(e.target.value);
                  setShowSourceDropdown(true);
                }}
                onFocus={() => setShowSourceDropdown(true)}
                placeholder={`${
                  sourceTypeOptions.find((o) => o.value === sourceType)?.label ?? ""
                } ara...`}
                className="w-full pl-8 pr-3 py-2 text-sm bg-bg-subtle border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              />

              {/* Dropdown */}
              {showSourceDropdown && sources && sources.length > 0 && (
                <div className="absolute z-10 w-full mt-1 max-h-48 overflow-y-auto bg-bg-elevated border border-border rounded-card shadow-lg">
                  {sources.map((source) => (
                    <button
                      key={source.id}
                      type="button"
                      onClick={() => handleSourceSelect(source.id, source.title)}
                      className="w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-bg-subtle transition-colors"
                    >
                      {source.title}
                    </button>
                  ))}
                </div>
              )}

              {showSourceDropdown && sources && sources.length === 0 && sourceSearch && (
                <div className="absolute z-10 w-full mt-1 bg-bg-elevated border border-border rounded-card shadow-lg px-3 py-3 text-sm text-text-muted">
                  Sonuç bulunamadı.
                </div>
              )}
            </div>
          )}

          <input type="hidden" {...register("source_id")} />
          <input type="hidden" {...register("source_title")} />
          {errors.source_id && (
            <p className="text-xs text-status-error mt-1">
              {errors.source_id.message}
            </p>
          )}
        </div>

        {/* Alıntı Metni */}
        <div>
          <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
            Alıntı Metni
          </label>
          <textarea
            placeholder="Alıntınızı buraya yazın..."
            className="w-full min-h-[120px] px-3 py-2.5 text-sm bg-bg-subtle border border-border rounded-card text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary resize-y leading-relaxed"
            {...register("content")}
          />
          {errors.content && (
            <p className="text-xs text-status-error mt-1">
              {errors.content.message}
            </p>
          )}
        </div>

        {/* Referans (Sayfa / Zaman) */}
        <div>
          <label className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider block mb-2">
            Referans (Opsiyonel)
          </label>
          <input
            type="text"
            placeholder="Örn: s. 42, 01:23:45, Bölüm 3"
            className="w-full px-3 py-2.5 text-sm bg-bg-subtle border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
            {...register("reference")}
          />
        </div>

        {/* Aksiyonlar */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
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
      </form>
    </Modal>
  );
}
