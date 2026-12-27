interface Bucket {
  count: number;
  resetAt: number;
  lastRequestAt: number;
}

const buckets = new Map<string, Bucket>();

export const DEFAULT_COOLDOWN_MS = 10_000;

/**
 * Simple in-memory rate limiter with both sliding window and minimum per-key
 * cooldown (default 10s) to prevent double-clicks from burning Free Tier RPM.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number = 10,
  windowMs: number = 60_000,
  cooldownMs: number = DEFAULT_COOLDOWN_MS
): { allowed: boolean; retryAfterSec: number; reason?: "cooldown" | "window" } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs, lastRequestAt: now });
    return { allowed: true, retryAfterSec: 0 };
  }

  const elapsedSinceLast = now - existing.lastRequestAt;
  if (cooldownMs > 0 && elapsedSinceLast < cooldownMs) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((cooldownMs - elapsedSinceLast) / 1000)
    );
    return { allowed: false, retryAfterSec, reason: "cooldown" };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec, reason: "window" };
  }

  existing.count += 1;
  existing.lastRequestAt = now;
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimitStore(): void {
  buckets.clear();
}
