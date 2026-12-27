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

export const HOTMART_EVENTS = [
  "PURCHASE_APPROVED",
  "PURCHASE_COMPLETE",
  "PURCHASE_REFUNDED",
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
  "PURCHASE_CANCELED",
  "PURCHASE_EXPIRED",
  "PURCHASE_BILLET_PRINTED",
  "PURCHASE_DELAYED",
] as const;
export const hotmartEventSchema = z.enum(HOTMART_EVENTS);
export type HotmartEvent = z.infer<typeof hotmartEventSchema>;

export const HOTMART_TRACKED_EVENTS = [
  "PURCHASE_APPROVED",
  "PURCHASE_COMPLETE",
  "PURCHASE_REFUNDED",
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
] as const;
export type HotmartTrackedEvent = (typeof HOTMART_TRACKED_EVENTS)[number];

/**
 * Tolerant envelope for Hotmart Webhook 2.0.0 so non-purchase, club,
 * logistics, or abandoned-cart events do not fail schema validation with 400.
 */
export const hotmartWebhookEnvelopeSchema = z
  .object({
    id: z.string().optional(),
    creation_date: z.number().optional(),
    version: z.string().optional(),
    event: z.string().trim().min(1),
    data: z
      .object({
        product: z
          .object({
            id: z.union([z.number(), z.string()]).optional(),
            name: z.string().optional(),
            ucode: z.string().optional(),
          })
          .passthrough()
          .optional(),
        buyer: z
          .object({
            email: z.string().trim().optional(),
            name: z.string().trim().optional(),
            ucode: z.string().optional(),
          })
          .passthrough()
          .optional(),
        purchase: z
          .object({
            transaction: z.string().trim().optional(),
            status: z.string().trim().optional(),
            origin: z
              .object({
                xcod: z.string().trim().optional(),
                sck: z.string().trim().optional(),
              })
              .passthrough()
              .optional(),
          })
          .passthrough()
          .optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export type HotmartWebhookEnvelope = z.infer<typeof hotmartWebhookEnvelopeSchema>;

/**
 * Strict Hotmart Webhook 2.0.0 payload contract for tracked purchase/refund events.
 * Tolerates additional undocumented fields via `.passthrough()`.
 */
export const hotmartWebhookSchema = z
  .object({
    id: z.string().optional(),
    creation_date: z.number().optional(),
    version: z.string().optional(),
    event: hotmartEventSchema,
    data: z
      .object({
        product: z
          .object({
            id: z.union([z.number(), z.string()]),
            name: z.string().optional(),
            ucode: z.string().optional(),
          })
          .passthrough(),
        buyer: z
          .object({
            email: z.string().trim().email().toLowerCase(),
            name: z.string().trim().optional(),
            ucode: z.string().optional(),
          })
          .passthrough(),
        purchase: z
          .object({
            transaction: z.string().trim().min(1),
            status: z.string().trim().min(1),
            origin: z
              .object({
                xcod: z.string().trim().optional(),
                sck: z.string().trim().optional(),
              })
              .passthrough()
              .optional(),
          })
          .passthrough(),
      })
      .passthrough(),
  })
  .passthrough();

export type HotmartWebhookPayload = z.infer<typeof hotmartWebhookSchema>;