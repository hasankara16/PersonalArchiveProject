import { z } from "zod";

export const bookSchema = z.object({
  title: z.string().min(1, "Kitap adı gereklidir."),
  author: z.string().min(1, "Yazar adı gereklidir."),
  cover_url: z.string().url("Geçerli bir URL girin.").or(z.literal("")).optional(),
  genres: z.array(z.string()),
  page_count: z.number().int().positive().nullable().optional(),
  current_page: z.number().int().min(0),
  rating: z.number().min(0).max(10).nullable().optional(),
  status: z.enum(["sirda", "okunuyor", "okundu"]),
  started_at: z.string().nullable().optional(),
  finished_at: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export type BookFormData = z.infer<typeof bookSchema>;
