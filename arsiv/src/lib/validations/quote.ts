import { z } from "zod";

export const quoteSchema = z.object({
  source_type: z.enum(["kitap", "film", "dizi", "anime"]),
  source_id: z.string().uuid("Kaynak seçmelisiniz."),
  source_title: z.string().min(1),
  content: z.string().min(1, "Alıntı metni gereklidir."),
  reference: z.string().nullable().optional(),
});

export type QuoteFormData = z.infer<typeof quoteSchema>;
