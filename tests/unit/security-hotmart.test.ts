import { afterEach, describe, expect, it } from "vitest";
import { generateDraftToken, safeEqual } from "@/lib/crypto";
import { buildHotmartCheckoutUrl } from "@/lib/hotmart";

describe("crypto helpers", () => {
  it("generates unique URL-safe draft tokens of sufficient entropy", () => {
    const t1 = generateDraftToken();
    const t2 = generateDraftToken();
    expect(t1.length).toBeGreaterThanOrEqual(24);
    expect(t1).not.toBe(t2);
    expect(t1).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("compares strings in constant time without throwing on length mismatch", () => {
    expect(safeEqual("secret-token-123", "secret-token-123")).toBe(true);
    expect(safeEqual("secret-token-123", "secret-token-124")).toBe(false);
    expect(safeEqual("short", "much-longer-secret-string")).toBe(false);
    expect(safeEqual("", "")).toBe(false);
    expect(safeEqual(null, "abc")).toBe(false);
    expect(safeEqual("abc", undefined)).toBe(false);
  });
});

describe("buildHotmartCheckoutUrl", () => {
  const originalEs = process.env.NEXT_PUBLIC_HOTMART_URL_ES;
  const originalPt = process.env.NEXT_PUBLIC_HOTMART_URL_PT;

  afterEach(() => {
    process.env.NEXT_PUBLIC_HOTMART_URL_ES = originalEs;
    process.env.NEXT_PUBLIC_HOTMART_URL_PT = originalPt;
  });

  it("appends ?xcod= when base URL has no query string and encodes name/email", () => {
    const url = buildHotmartCheckoutUrl({
      locale: "es",
      draftToken: "tok_abc123_xyz7890123",
      name: "Sofía Méndez",
      email: "sofia+2027@example.com",
      baseUrlOverride: "https://pay.hotmart.com/PRODUCT_ES",
    });

    expect(url).toBe(
      "https://pay.hotmart.com/PRODUCT_ES?xcod=tok_abc123_xyz7890123&name=Sof%C3%ADa%20M%C3%A9ndez&email=sofia%2B2027%40example.com"
    );
  });

  it("appends &xcod= when base URL already contains query params", () => {
    const url = buildHotmartCheckoutUrl({
      locale: "pt-BR",
      draftToken: "tok_pt_9876543210abcdef",
      baseUrlOverride: "https://pay.hotmart.com/PRODUCT_PT?off=promo2027",
    });

    expect(url).toBe(
      "https://pay.hotmart.com/PRODUCT_PT?off=promo2027&xcod=tok_pt_9876543210abcdef"
    );
  });

  it("returns null when checkout URL env var is not configured", () => {
    delete process.env.NEXT_PUBLIC_HOTMART_URL_ES;
    expect(
      buildHotmartCheckoutUrl({
        locale: "es",
        draftToken: "tok_1234567890123456",
      })
    ).toBeNull();
  });
});
