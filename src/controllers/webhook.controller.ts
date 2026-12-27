import type { Prisma } from "@/generated/prisma/client";
import { safeEqual } from "@/lib/crypto";
import { calendarModel } from "@/models/calendar.model";
import { orderModel } from "@/models/order.model";
import {
  hotmartWebhookSchema,
  type HotmartEvent,
  type OrderStatus,
} from "@/models/schemas/order.schema";
import { userModel } from "@/models/user.model";
import type { ControllerResult } from "./calendar.controller";

export interface WebhookResponseBody {
  ok: boolean;
  action?:
    | "approved"
    | "duplicate_approved"
    | "refunded"
    | "chargeback"
    | "ignored_event"
    | "ignored_product";
  transaction?: string;
  calendar_updated?: boolean;
  error?: string;
  details?: unknown;
}

const APPROVAL_EVENTS = new Set<HotmartEvent>([
  "PURCHASE_APPROVED",
  "PURCHASE_COMPLETE",
]);

const CHARGEBACK_EVENTS = new Set<HotmartEvent>([
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
]);

export const webhookController = {
  async handleHotmartWebhook(
    rawBody: unknown,
    receivedHottok: string | null | undefined
  ): Promise<ControllerResult<WebhookResponseBody>> {
    const expectedHottok = process.env.HOTMART_HOTTOK;
    if (!expectedHottok || !safeEqual(receivedHottok, expectedHottok)) {
      return {
        status: 401,
        body: { ok: false, error: "Unauthorized webhook signature" },
      };
    }

    const parsed = hotmartWebhookSchema.safeParse(rawBody);
    if (!parsed.success) {
      return {
        status: 400,
        body: {
          ok: false,
          error: "Invalid Hotmart webhook payload",
          details: parsed.error.flatten(),
        },
      };
    }

    const payload = parsed.data;
    const expectedProductId = process.env.HOTMART_PRODUCT_ID?.trim();
    const receivedProductId = String(payload.data.product.id);

    // Return 200 if product does not match so Hotmart does not deactivate the webhook.
    if (expectedProductId && receivedProductId !== expectedProductId) {
      console.warn(
        `[hotmart-webhook] Ignored unrelated product_id=${receivedProductId}`
      );
      return {
        status: 200,
        body: {
          ok: true,
          action: "ignored_product",
          transaction: payload.data.purchase.transaction,
        },
      };
    }

    const event = payload.event;
    const transactionCode = payload.data.purchase.transaction;
    const buyerEmail = payload.data.buyer.email;
    const buyerName = payload.data.buyer.name ?? "";
    const draftToken = payload.data.purchase.origin?.xcod?.trim() || undefined;
    const rawJson = rawBody as Prisma.InputJsonValue;

    if (
      !APPROVAL_EVENTS.has(event) &&
      event !== "PURCHASE_REFUNDED" &&
      !CHARGEBACK_EVENTS.has(event)
    ) {
      return {
        status: 200,
        body: {
          ok: true,
          action: "ignored_event",
          transaction: transactionCode,
        },
      };
    }

    const result = await calendarModel.runInTransaction(async (tx) => {
      const existingOrder = await orderModel.findByTransactionCode(
        transactionCode,
        tx
      );

      const user = await userModel.upsertByEmail(
        {
          email: buyerEmail,
          full_name: buyerName,
          locale: "es",
        },
        tx
      );

      // 1) Approval / Complete (idempotent on duplicate transaction_code)
      if (APPROVAL_EVENTS.has(event)) {
        const isDuplicateApproved = existingOrder?.status === "approved";

        await orderModel.upsertHotmartOrder(
          {
            user_id: user.id,
            transaction_code: transactionCode,
            status: "approved",
            raw_payload: rawJson,
          },
          tx
        );

        let calendarUpdated = false;
        if (draftToken) {
          const updated = await calendarModel.setPremiumByDraftToken(
            draftToken,
            { user_id: user.id, is_premium: true },
            tx
          );
          calendarUpdated = updated !== null;
        }

        return {
          action: (isDuplicateApproved ? "duplicate_approved" : "approved") as
            | "approved"
            | "duplicate_approved",
          calendarUpdated,
        };
      }

      // 2) Refund / Chargeback / Protest -> MUST update existing transaction and revoke premium
      const targetStatus: OrderStatus =
        event === "PURCHASE_REFUNDED" ? "refunded" : "chargeback";

      await orderModel.upsertHotmartOrder(
        {
          user_id: existingOrder?.user_id ?? user.id,
          transaction_code: transactionCode,
          status: targetStatus,
          raw_payload: rawJson,
        },
        tx
      );

      let calendarUpdated = false;
      if (draftToken) {
        const revoked = await calendarModel.setPremiumByDraftToken(
          draftToken,
          { is_premium: false },
          tx
        );
        calendarUpdated = revoked !== null;
      }

      const affectedUserId = existingOrder?.user_id ?? user.id;
      if (!calendarUpdated) {
        const remainingApproved = await orderModel.countApprovedByUserId(
          affectedUserId,
          tx
        );
        if (remainingApproved === 0) {
          const count = await calendarModel.revokePremiumByUserId(
            affectedUserId,
            tx
          );
          calendarUpdated = count > 0;
        }
      }

      return {
        action: targetStatus as "refunded" | "chargeback",
        calendarUpdated,
      };
    });

    return {
      status: 200,
      body: {
        ok: true,
        action: result.action,
        transaction: transactionCode,
        calendar_updated: result.calendarUpdated,
      },
    };
  },
};
