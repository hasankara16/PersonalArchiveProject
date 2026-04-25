"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useCreateCollection, useUpdateCollection } from "@/hooks/useCollections";
import { useNotification } from "@/hooks/useNotification";
import type { Collection } from "@/types/app";

interface CollectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  collection?: Collection | null;
}

export function CollectionFormModal({
  isOpen,
  onClose,
  collection,
}: CollectionFormModalProps) {
  const [name, setName] = useState("");
  const notify = useNotification();
  const createCollection = useCreateCollection();
  const updateCollection = useUpdateCollection();

  const isEditing = !!collection;

  useEffect(() => {
    if (isOpen) {
      setName(collection?.name ?? "");
    }
  }, [isOpen, collection]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      notify.error("Koleksiyon adı boş olamaz.");
      return;
    }

    if (isEditing) {
      updateCollection.mutate(
        { id: collection!.id, name: trimmed },
        {
          onSuccess: () => {
            notify.success("Koleksiyon güncellendi.");
            onClose();
          },
          onError: () => notify.error("Güncelleme sırasında hata oluştu."),
        }
      );
    } else {
      createCollection.mutate(trimmed, {
        onSuccess: () => {
          notify.success("Koleksiyon oluşturuldu.");
          onClose();
        },
        onError: () => notify.error("Oluşturma sırasında hata oluştu."),
      });
    }
  }

  const isPending = createCollection.isPending || updateCollection.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Koleksiyonu Düzenle" : "Koleksiyon Oluştur"}
    >
      <form onSubmit={handleSubmit}>
        <label className="block text-sm text-text-secondary mb-2">
          Koleksiyon Adı
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ör. Bilim Kurgu Favorileri"
          className="w-full px-3 py-2 text-sm bg-bg-surface border border-border rounded-button text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors"
          autoFocus
          maxLength={100}
        />
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" type="button" onClick={onClose} disabled={isPending}>
            İptal
          </Button>
          <Button type="submit" isLoading={isPending}>
            {isEditing ? "Kaydet" : "Oluştur"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
