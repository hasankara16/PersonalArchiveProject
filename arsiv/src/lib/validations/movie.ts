import { z } from "zod";

export const movieSchema = z.object({
  title: z.string().min(1, "Film adı gereklidir."),
  director: z.string().nullable().optional(),
  cover_url: z.string().url("Geçerli bir URL girin.").or(z.literal("")).optional(),
  genres: z.array(z.string()),
  release_year: z.number().int().nullable().optional(),
  duration_min: z.number().int().positive().nullable().optional(),
  watched_at: z.string().nullable().optional(),
  rating: z.number().min(0).max(10).nullable().optional(),
  status: z.enum(["sirda", "izlendi"]),
  notes: z.string().nullable().optional(),
});

export type MovieFormData = z.infer<typeof movieSchema>;
