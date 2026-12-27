import { z } from "zod";
import { uuidSchema } from "./common.schema";

export const ORDER_PROVIDERS = ["hotmart"] as const;
export const orderProviderSchema = z.enum(ORDER_PROVIDERS);
export type OrderProvider = z.infer<typeof orderProviderSchema>;

export const ORDER_STATUSES = ["approved", "refunded", "chargeback"] as const;
export const orderStatusSchema = z.enum(ORDER_STATUSES);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const orderSchema = z.object({
  id: uuidSchema,
  user_id: uuidSchema,
  provider: orderProviderSchema,
  transaction_code: z.string().trim().min(1).max(128),
  status: orderStatusSchema,
  raw_payload: z.record(z.string(), z.unknown()),
  created_at: z.string().datetime(),
});
export type Order = z.infer<typeof orderSchema>;

export const hotmartWebhookSchema = z.object({
  event: z.string().min(1),
  hottok: z.string().min(1).optional(),
  data: z
    .object({
      buyer: z.object({
        email: z.string().email(),
        name: z.string().optional(),
      }),
      purchase: z.object({
        transaction: z.string().min(1),
        status: z.string().min(1),
        origin: z
          .object({
            sck: z.string().optional(),
            xcod: z.string().optional(),
          })
          .optional(),
      }),
    })
    .passthrough(),
});
export type HotmartWebhookPayload = z.infer<typeof hotmartWebhookSchema>;
