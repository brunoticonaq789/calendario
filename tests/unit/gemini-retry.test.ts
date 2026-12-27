import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}));

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    interactions = {
      create: mockCreate,
    };
  },
}));

import { generateStructuredJson } from "@/lib/gemini";

describe("gemini structured generation retry policy", () => {
  const originalKey = process.env.GOOGLE_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GOOGLE_API_KEY = "fake-server-key-for-unit-test";
  });

  afterEach(() => {
    process.env.GOOGLE_API_KEY = originalKey;
  });

  it("retries ONCE on 429 and returns null fallback cleanly if retry also fails", async () => {
    const err429 = Object.assign(new Error("429 RESOURCE_EXHAUSTED"), {
      status: 429,
    });
    mockCreate.mockRejectedValue(err429);

    const result = await generateStructuredJson({
      prompt: "test",
      schema: { type: "object" },
      retryBackoffMs: 1,
    });

    expect(result).toBeNull();
    // Initial attempt + exactly 1 retry = 2 calls
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });

  it("retries ONCE on 503 and succeeds if the retry returns valid JSON", async () => {
    const err503 = Object.assign(new Error("503 UNAVAILABLE"), {
      status: 503,
    });
    mockCreate
      .mockRejectedValueOnce(err503)
      .mockResolvedValueOnce({
        outputs: [{ text: JSON.stringify({ ok: true }) }],
      });

    const result = await generateStructuredJson({
      prompt: "test",
      schema: { type: "object" },
      retryBackoffMs: 1,
    });

    expect(result).toEqual({ ok: true });
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });

  it("does NOT retry on non-retryable errors (e.g., 400)", async () => {
    const err400 = Object.assign(new Error("400 INVALID_ARGUMENT"), {
      status: 400,
    });
    mockCreate.mockRejectedValue(err400);

    const result = await generateStructuredJson({
      prompt: "test",
      schema: { type: "object" },
      retryBackoffMs: 1,
    });

    expect(result).toBeNull();
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });
});
