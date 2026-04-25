import { z } from "zod";

export const goalSchema = z.object({
  year: z.number().int().min(2026),
  book_goal: z.number().int().min(0),
  movie_goal: z.number().int().min(0),
  series_goal: z.number().int().min(0),
  anime_goal: z.number().int().min(0),
  writing_goal: z.number().int().min(0),
});

export type GoalFormData = z.infer<typeof goalSchema>;
