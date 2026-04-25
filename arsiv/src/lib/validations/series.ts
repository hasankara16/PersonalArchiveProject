import { z } from "zod";

export const seriesSchema = z.object({
  title: z.string().min(1, "Dizi adı gereklidir."),
  creator: z.string().nullable().optional(),
  cover_url: z.string().url("Geçerli bir URL girin.").or(z.literal("")).optional(),
  genres: z.array(z.string()),
  release_year: z.number().int().nullable().optional(),
  total_seasons: z.number().int().positive().nullable().optional(),
  current_season: z.number().int().min(1),
  current_episode: z.number().int().min(1),
  episodes_per_season: z.number().int().positive().nullable().optional(),
  status: z.enum(["sirda", "izleniyor", "izlendi"]),
  started_at: z.string().nullable().optional(),
  finished_at: z.string().nullable().optional(),
  rating: z.number().min(0).max(10).nullable().optional(),
  notes: z.string().nullable().optional(),
});

export type SeriesFormData = z.infer<typeof seriesSchema>;
