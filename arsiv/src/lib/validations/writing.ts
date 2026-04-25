import { z } from "zod";

export const writingSchema = z.object({
  title: z.string().min(1, "Başlık gereklidir."),
  category: z.string().nullable().optional(),
  cover_url: z.string().url("Geçerli bir URL girin.").or(z.literal("")).optional(),
  content: z.string().min(1, "İçerik gereklidir."),
  status: z.enum(["taslak", "yayinda"]),
});

export type WritingFormData = z.infer<typeof writingSchema>;
