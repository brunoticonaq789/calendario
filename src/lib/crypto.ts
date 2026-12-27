import crypto from "node:crypto";

/**
 * Generates a cryptographically strong, URL-safe `draft_token`.
 * 24 random bytes -> 32 base64url characters (192 bits of entropy).
 */
export function generateDraftToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

/**
 * Constant-time string comparison using `crypto.timingSafeEqual`.
 * Safely handles empty strings and mismatched lengths without throwing.
 */
export function safeEqual(
  a: string | null | undefined,
  b: string | null | undefined
): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }

  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");

  if (bufA.length === 0 || bufB.length === 0) {
    return false;
  }

  // Hash both buffers to fixed 32-byte length so timingSafeEqual never throws
  // and length differences do not short-circuit timing.
  const digestA = crypto.createHash("sha256").update(bufA).digest();
  const digestB = crypto.createHash("sha256").update(bufB).digest();

  return crypto.timingSafeEqual(digestA, digestB) && bufA.length === bufB.length;
}
