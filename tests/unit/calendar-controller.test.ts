import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockCalendarModel,
  mockUserModel,
  mockOrderModel,
} = vi.hoisted(() => ({
  mockCalendarModel: {
    runInTransaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({})
    ),
    createWithGoals: vi.fn(),
    findById: vi.fn(),
    findByIdWithGoals: vi.fn(),
    updateWithGoals: vi.fn(),
  },
  mockUserModel: {
    upsertByEmail: vi.fn(),
  },
  mockOrderModel: {
    findLatestByUserId: vi.fn(),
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

import { calendarController } from "@/controllers/calendar.controller";

const SAMPLE_ID = "11111111-1111-4111-8111-111111111111";
const VALID_TOKEN = "draft_token_valid_1234567890";
const OTHER_TOKEN = "draft_token_wrong_0987654321";

describe("calendarController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a draft calendar with is_premium=false and returns id + draft_token", async () => {
    mockCalendarModel.createWithGoals.mockResolvedValue({
      id: SAMPLE_ID,
      draft_token: VALID_TOKEN,
      is_premium: false,
    });

    const result = await calendarController.createCalendar({
      display_name: "Sofía Méndez",
      locale: "es",
      goals: [
        {
          area: "health",
          title: "Correr 10K",
          kind: "milestone",
          start_date: "2027-05-15",
        },
      ],
    });

    expect(result.status).toBe(201);
    expect(result.body).toMatchObject({
      id: SAMPLE_ID,
      draft_token: VALID_TOKEN,
      is_premium: false,
    });
    expect(mockCalendarModel.createWithGoals).toHaveBeenCalledWith(
      expect.objectContaining({
        paper_size: "letter",
        week_start: "monday",
      }),
      expect.anything()
    );
  });

  it("rejects PATCH when draft_token is missing or does not match", async () => {
    mockCalendarModel.findById.mockResolvedValue({
      id: SAMPLE_ID,
      draft_token: VALID_TOKEN,
      display_name: "Sofía",
      locale: "es",
      is_premium: false,
      created_at: new Date("2027-01-01T00:00:00.000Z"),
    });

    const missing = await calendarController.updateCalendar(
      SAMPLE_ID,
      { display_name: "Otro" },
      null
    );
    expect(missing.status).toBe(401);
    expect(mockCalendarModel.updateWithGoals).not.toHaveBeenCalled();

    const wrong = await calendarController.updateCalendar(
      SAMPLE_ID,
      { display_name: "Hack", draft_token: OTHER_TOKEN },
      null
    );
    expect(wrong.status).toBe(403);
    expect(mockCalendarModel.updateWithGoals).not.toHaveBeenCalled();
  });

  it("allows PATCH with matching draft_token and associates user email safely", async () => {
    mockCalendarModel.findById.mockResolvedValue({
      id: SAMPLE_ID,
      draft_token: VALID_TOKEN,
      display_name: "Sofía",
      locale: "es",
      is_premium: false,
      created_at: new Date("2027-01-01T00:00:00.000Z"),
    });
    mockUserModel.upsertByEmail.mockResolvedValue({ id: "user-uuid-1" });
    mockCalendarModel.updateWithGoals.mockResolvedValue({
      id: SAMPLE_ID,
      is_premium: false,
    });

    const res = await calendarController.updateCalendar(
      SAMPLE_ID,
      { display_name: "Sofía M.", email: "sofia@example.com" },
      VALID_TOKEN
    );

    expect(res.status).toBe(200);
    expect(mockUserModel.upsertByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "sofia@example.com" }),
      expect.anything()
    );
    expect(mockCalendarModel.updateWithGoals).toHaveBeenCalledWith(
      SAMPLE_ID,
      expect.objectContaining({
        user_id: "user-uuid-1",
        display_name: "Sofía M.",
      }),
      expect.anything()
    );
  });

  it("omits email, user_id, and draft_token in getPublicCalendar", async () => {
    mockCalendarModel.findByIdWithGoals.mockResolvedValue({
      id: SAMPLE_ID,
      user_id: "secret-user-id",
      draft_token: VALID_TOKEN,
      display_name: "Sofía Méndez",
      locale: "es",
      paper_size: "letter",
      week_start: "monday",
      theme_config: { paletteId: "esmeralda_editorial", showWeekNumbers: false },
      is_premium: true,
      created_at: new Date("2027-01-01T00:00:00.000Z"),
      goals: [],
    });

    const res = await calendarController.getPublicCalendar(SAMPLE_ID);
    expect(res.status).toBe(200);
    expect("draft_token" in res.body).toBe(false);
    expect("user_id" in res.body).toBe(false);
    expect("email" in res.body).toBe(false);
    expect(res.body).toMatchObject({
      id: SAMPLE_ID,
      display_name: "Sofía Méndez",
      is_premium: true,
    });
  });

  it("returns status only when draft_token matches", async () => {
    mockCalendarModel.findById.mockResolvedValue({
      id: SAMPLE_ID,
      user_id: "user-uuid-1",
      draft_token: VALID_TOKEN,
      is_premium: true,
      created_at: new Date("2027-01-01T00:00:00.000Z"),
    });
    mockOrderModel.findLatestByUserId.mockResolvedValue({
      created_at: new Date("2027-01-02T12:00:00.000Z"),
    });

    const denied = await calendarController.getCalendarStatus(SAMPLE_ID, OTHER_TOKEN);
    expect(denied.status).toBe(403);

    const ok = await calendarController.getCalendarStatus(SAMPLE_ID, VALID_TOKEN);
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({
      is_premium: true,
      status: "approved",
      updated_at: "2027-01-02T12:00:00.000Z",
    });
  });
});
