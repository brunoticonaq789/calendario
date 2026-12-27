import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockCalendarModel,
  mockUserModel,
  mockOrderModel,
} = vi.hoisted(() => ({
  mockCalendarModel: {
    runInTransaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({})
    ),
    setPremiumByDraftToken: vi.fn(),
    revokePremiumByUserId: vi.fn(),
  },
  mockUserModel: {
    upsertByEmail: vi.fn(),
  },
  mockOrderModel: {
    findByTransactionCode: vi.fn(),
    upsertHotmartOrder: vi.fn(),
    countApprovedByUserId: vi.fn(),
  },
}));

vi.mock("@/models/calendar.model", () => ({
  calendarModel: mockCalendarModel,
}));
vi.mock("@/models/user.model", () => ({
  userModel: mockUserModel,
}));
vi.mock("@/models/order.model", () => ({
  orderModel: mockOrderModel,
}));

import { webhookController } from "@/controllers/webhook.controller";

const TEST_HOTTOK = "test-hottok-secret-value";
const DRAFT_TOKEN = "draft_token_buyer_1234567890";

function buildPayload(
  event: string,
  overrides?: { productId?: number; transaction?: string; xcod?: string }
) {
  return {
    version: "2.0.0",
    event,
    data: {
      product: { id: overrides?.productId ?? 123456, name: "Calendario 2027" },
      buyer: { email: "comprador@example.com", name: "Comprador Test" },
      purchase: {
        transaction: overrides?.transaction ?? "HP1234567890",
        status: event,
        origin: {
          xcod: overrides?.xcod ?? DRAFT_TOKEN,
        },
      },
    },
  };
}

describe("webhookController (Hotmart 2.0.0)", () => {
  const originalHottok = process.env.HOTMART_HOTTOK;
  const originalProductId = process.env.HOTMART_PRODUCT_ID;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.HOTMART_HOTTOK = TEST_HOTTOK;
    process.env.HOTMART_PRODUCT_ID = "123456";
    mockUserModel.upsertByEmail.mockResolvedValue({ id: "user-1" });
    mockCalendarModel.setPremiumByDraftToken.mockResolvedValue({
      id: "cal-1",
      is_premium: true,
    });
  });

  afterEach(() => {
    process.env.HOTMART_HOTTOK = originalHottok;
    process.env.HOTMART_PRODUCT_ID = originalProductId;
  });

  it("rejects missing or invalid hottok with 401", async () => {
    const res1 = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_APPROVED"),
      "wrong-token"
    );
    expect(res1.status).toBe(401);
    expect(mockOrderModel.upsertHotmartOrder).not.toHaveBeenCalled();

    const res2 = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_APPROVED"),
      null
    );
    expect(res2.status).toBe(401);
  });

  it("ignores unrelated product_id with 200 so Hotmart keeps webhook active", async () => {
    const res = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_APPROVED", { productId: 999999 }),
      TEST_HOTTOK
    );
    expect(res.status).toBe(200);
    expect(res.body.action).toBe("ignored_product");
    expect(mockOrderModel.upsertHotmartOrder).not.toHaveBeenCalled();
  });

  it("activates is_premium=true on PURCHASE_APPROVED", async () => {
    mockOrderModel.findByTransactionCode.mockResolvedValue(null);

    const res = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_APPROVED"),
      TEST_HOTTOK
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ok: true,
      action: "approved",
      transaction: "HP1234567890",
      calendar_updated: true,
    });
    expect(mockOrderModel.upsertHotmartOrder).toHaveBeenCalledWith(
      expect.objectContaining({ status: "approved", transaction_code: "HP1234567890" }),
      expect.anything()
    );
    expect(mockCalendarModel.setPremiumByDraftToken).toHaveBeenCalledWith(
      DRAFT_TOKEN,
      { user_id: "user-1", is_premium: true },
      expect.anything()
    );
  });

  it("handles duplicate PURCHASE_APPROVED idempotently with 200", async () => {
    mockOrderModel.findByTransactionCode.mockResolvedValue({
      id: "order-1",
      user_id: "user-1",
      status: "approved",
      transaction_code: "HP1234567890",
    });

    const res = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_APPROVED"),
      TEST_HOTTOK
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ok: true,
      action: "duplicate_approved",
      transaction: "HP1234567890",
    });
  });

  it("updates existing transaction to refunded and revokes is_premium=false on PURCHASE_REFUNDED", async () => {
    mockOrderModel.findByTransactionCode.mockResolvedValue({
      id: "order-1",
      user_id: "user-1",
      status: "approved",
      transaction_code: "HP1234567890",
    });
    mockCalendarModel.setPremiumByDraftToken.mockResolvedValue({
      id: "cal-1",
      is_premium: false,
    });

    const res = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_REFUNDED"),
      TEST_HOTTOK
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ok: true,
      action: "refunded",
      calendar_updated: true,
    });
    expect(mockOrderModel.upsertHotmartOrder).toHaveBeenCalledWith(
      expect.objectContaining({ status: "refunded", transaction_code: "HP1234567890" }),
      expect.anything()
    );
    expect(mockCalendarModel.setPremiumByDraftToken).toHaveBeenCalledWith(
      DRAFT_TOKEN,
      { is_premium: false },
      expect.anything()
    );
  });

  it("revokes via user_id fallback when chargeback omits xcod and no approved orders remain", async () => {
    mockOrderModel.findByTransactionCode.mockResolvedValue({
      id: "order-1",
      user_id: "user-1",
      status: "approved",
      transaction_code: "HP1234567890",
    });
    mockOrderModel.countApprovedByUserId.mockResolvedValue(0);
    mockCalendarModel.revokePremiumByUserId.mockResolvedValue(1);

    const base = buildPayload("PURCHASE_CHARGEBACK");
    const payload = {
      ...base,
      data: {
        ...base.data,
        purchase: {
          transaction: base.data.purchase.transaction,
          status: base.data.purchase.status,
        },
      },
    };

    const res = await webhookController.handleHotmartWebhook(
      payload,
      TEST_HOTTOK
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ok: true,
      action: "chargeback",
      calendar_updated: true,
    });
    expect(mockCalendarModel.revokePremiumByUserId).toHaveBeenCalledWith(
      "user-1",
      expect.anything()
    );
  });

  it("acknowledges non-activation events (PURCHASE_DELAYED) with 200 without activating premium", async () => {
    const res = await webhookController.handleHotmartWebhook(
      buildPayload("PURCHASE_DELAYED"),
      TEST_HOTTOK
    );
    expect(res.status).toBe(200);
    expect(res.body.action).toBe("ignored_event");
    expect(mockCalendarModel.setPremiumByDraftToken).not.toHaveBeenCalled();
  });
});
