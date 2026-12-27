import { z } from "zod";
import { localeSchema, uuidSchema } from "./common.schema";

export const createUserInputSchema = z.object({
  full_name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().toLowerCase(),
  locale: localeSchema.default("es"),
});
export type CreateUserInput = z.infer<typeof createUserInputSchema>;

export const userSchema = z.object({
  id: uuidSchema,
  full_name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().toLowerCase(),
  locale: localeSchema,
  created_at: z.string().datetime(),
});
export type User = z.infer<typeof userSchema>;
