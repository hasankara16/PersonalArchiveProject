import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type {
  Collection,
  CollectionItem,
  CollectionItemType,
  CollectionWithCounts,
} from "@/types/app";

// ===== Tüm koleksiyonlar (kapak + sayımlarla) =====
export function useCollections() {
  const supabase = createClient();

  return useQuery({
    queryKey: ["collections"],
    queryFn: async (): Promise<CollectionWithCounts[]> => {
      // Koleksiyonları getir
      const { data: collections, error } = await supabase
        .from("collections")
        .select("*")
        .order("updated_at", { ascending: false });

      if (error) throw error;
      if (!collections?.length) return [];

      // Tüm koleksiyonların öğelerini tek sorguda getir
      const collectionIds = collections.map((c) => c.id);
      const { data: items, error: itemsError } = await supabase
        .from("collection_items")
        .select("collection_id, item_type, item_id")
        .in("collection_id", collectionIds);

      if (itemsError) throw itemsError;

      // Öğe sayılarını ve ID'lerini grupla
      const itemsByCollection = new Map<
        string,
        { counts: Record<CollectionItemType, number>; itemIds: { type: CollectionItemType; id: string }[] }
      >();

      for (const item of items ?? []) {
        const entry = itemsByCollection.get(item.collection_id) ?? {
          counts: { kitap: 0, film: 0, dizi: 0, anime: 0, yazi: 0 },
          itemIds: [],
        };
        entry.counts[item.item_type as CollectionItemType]++;
        entry.itemIds.push({ type: item.item_type as CollectionItemType, id: item.item_id });
        itemsByCollection.set(item.collection_id, entry);
      }

      // Kapak URL'lerini toplu çek (her tablodan)
      const tableMap: Record<CollectionItemType, string> = {
        kitap: "books",
        film: "movies",
        dizi: "series",
        anime: "anime",
        yazi: "writings",
      };

      const allItemIds = items?.map((i) => i.item_id) ?? [];
      const coverMap = new Map<string, string>();

      if (allItemIds.length > 0) {
        const coverPromises = Object.entries(tableMap).map(async ([type, table]) => {
          const typeItemIds = (items ?? [])
            .filter((i) => i.item_type === type)
            .map((i) => i.item_id);

          if (typeItemIds.length === 0) return;

          const { data } = await supabase
            .from(table)
            .select("id, cover_url")
            .in("id", typeItemIds);

          for (const row of data ?? []) {
            if (row.cover_url) {
              coverMap.set(row.id, row.cover_url);
            }
          }
        });

        await Promise.all(coverPromises);
      }

      return collections.map((col) => {
        const entry = itemsByCollection.get(col.id);
        const coverUrls = (entry?.itemIds ?? [])
          .map((item) => coverMap.get(item.id))
          .filter((url): url is string => !!url)
          .slice(0, 6); // Maksimum 6 kapak göster

        return {
          ...col,
          item_counts: entry?.counts ?? { kitap: 0, film: 0, dizi: 0, anime: 0, yazi: 0 },
          cover_urls: coverUrls,
        } as CollectionWithCounts;
      });
    },
  });
}

// ===== Tek koleksiyon =====
export function useCollection(id: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["collection", id],
    queryFn: async (): Promise<Collection> => {
      const { data, error } = await supabase
        .from("collections")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Collection;
    },
    enabled: !!id,
  });
}

// ===== Koleksiyon öğeleri (detay bilgileriyle) =====
export interface CollectionDetailItem {
  id: string;
  collection_item_id: string;
  item_type: CollectionItemType;
  item_id: string;
  title: string;
  cover_url: string | null;
  subtitle: string | null; // author, director, studio, etc.
  added_at: string;
}

export function useCollectionItems(collectionId: string) {
  const supabase = createClient();

  return useQuery({
    queryKey: ["collection-items", collectionId],
    queryFn: async (): Promise<CollectionDetailItem[]> => {
      const { data: items, error } = await supabase
        .from("collection_items")
        .select("*")
        .eq("collection_id", collectionId)
        .order("added_at", { ascending: false });

      if (error) throw error;
      if (!items?.length) return [];

      const tableMap: Record<CollectionItemType, string> = {
        kitap: "books",
        film: "movies",
        dizi: "series",
        anime: "anime",
        yazi: "writings",
      };

      const subtitleField: Record<CollectionItemType, string> = {
        kitap: "author",
        film: "director",
        dizi: "creator",
        anime: "studio",
        yazi: "category",
      };

      // Her tür için detay bilgilerini çek
      const detailMap = new Map<string, { title: string; cover_url: string | null; subtitle: string | null }>();

      const detailPromises = Object.entries(tableMap).map(async ([type, table]) => {
        const typeItems = items.filter((i) => i.item_type === type);
        if (typeItems.length === 0) return;

        const ids = typeItems.map((i) => i.item_id);
        const subField = subtitleField[type as CollectionItemType];
        const { data } = await supabase
          .from(table)
          .select(`id, title, cover_url, ${subField}`)
          .in("id", ids) as { data: Record<string, unknown>[] | null };

        for (const row of data ?? []) {
          detailMap.set(row.id as string, {
            title: row.title as string,
            cover_url: (row.cover_url as string) ?? null,
            subtitle: (row[subField] as string) ?? null,
          });
        }
      });

      await Promise.all(detailPromises);

      return items
        .map((item) => {
          const detail = detailMap.get(item.item_id);
          if (!detail) return null;
          return {
            id: item.item_id,
            collection_item_id: item.id,
            item_type: item.item_type as CollectionItemType,
            item_id: item.item_id,
            title: detail.title,
            cover_url: detail.cover_url,
            subtitle: detail.subtitle,
            added_at: item.added_at,
          };
        })
        .filter((item): item is CollectionDetailItem => item !== null);
    },
    enabled: !!collectionId,
  });
}

// ===== Koleksiyon Oluştur =====
export function useCreateCollection() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Oturum bulunamadı.");

      const { data, error } = await supabase
        .from("collections")
        .insert({ name, user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      return data as Collection;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });
}

// ===== Koleksiyon Güncelle =====
export function useUpdateCollection() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data, error } = await supabase
        .from("collections")
        .update({ name })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Collection;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      queryClient.invalidateQueries({ queryKey: ["collection", variables.id] });
    },
  });
}

// ===== Koleksiyon Sil =====
export function useDeleteCollection() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("collections").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });
}

// ===== Koleksiyona Öğe Ekle =====
export function useAddToCollection() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      collectionId,
      itemType,
      itemId,
    }: {
      collectionId: string;
      itemType: CollectionItemType;
      itemId: string;
    }) => {
      const { data, error } = await supabase
        .from("collection_items")
        .insert({
          collection_id: collectionId,
          item_type: itemType,
          item_id: itemId,
        })
        .select()
        .single();

      if (error) throw error;
      return data as CollectionItem;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      queryClient.invalidateQueries({
        queryKey: ["collection-items", variables.collectionId],
      });
    },
  });
}

// ===== Koleksiyona Toplu Öğe Ekle =====
export function useAddMultipleToCollection() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      collectionId,
      items,
    }: {
      collectionId: string;
      items: { item_type: CollectionItemType; item_id: string }[];
    }) => {
      const rows = items.map((item) => ({
        collection_id: collectionId,
        item_type: item.item_type,
        item_id: item.item_id,
      }));

      const { error } = await supabase
        .from("collection_items")
        .upsert(rows, { onConflict: "collection_id,item_type,item_id" });

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      queryClient.invalidateQueries({
        queryKey: ["collection-items", variables.collectionId],
      });
    },
  });
}

// ===== Koleksiyondan Öğe Kaldır =====
export function useRemoveFromCollection() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: {
      collectionItemId: string;
      collectionId: string;
    }) => {
      const { error } = await supabase
        .from("collection_items")
        .delete()
        .eq("id", variables.collectionItemId);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      queryClient.invalidateQueries({
        queryKey: ["collection-items", variables.collectionId],
      });
    },
  });
}
