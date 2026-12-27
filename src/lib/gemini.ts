import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_TIMEOUT_MS = 15_000;
export const GEMINI_RETRY_BACKOFF_MS = 2_500;
export const GEMINI_MAX_RETRIES = 1;

export function getGeminiApiKey(): string | null {
  const key = (
    process.env.GOOGLE_API_KEY ||
    process.env.GEMINI_API_KEY ||
    ""
  ).trim();
  return key.length > 0 ? key : null;
}

export function getGeminiModel(): string {
  const model = (process.env.GEMINI_MODEL || "").trim();
  return model.length > 0 ? model : DEFAULT_GEMINI_MODEL;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}

function isRetryableStatusError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const e = err as { status?: unknown; code?: unknown; message?: unknown };
  const status = typeof e.status === "number" ? e.status : typeof e.code === "number" ? e.code : null;
  if (status === 429 || status === 503) {
    return true;
  }
  const message = typeof e.message === "string" ? e.message : "";
  return /\b(429|503|RESOURCE_EXHAUSTED|UNAVAILABLE)\b/i.test(message);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractTextFromInteraction(interaction: unknown): string | null {
  if (!interaction || typeof interaction !== "object") {
    return null;
  }

  const record = interaction as {
    output_text?: unknown;
    outputs?: Array<{
      type?: unknown;
      text?: unknown;
      content?: Array<{ type?: unknown; text?: unknown }>;
    }>;
  };

  if (typeof record.output_text === "string" && record.output_text.trim()) {
    return record.output_text.trim();
  }

  if (Array.isArray(record.outputs)) {
    const chunks: string[] = [];
    for (const out of record.outputs) {
      if (typeof out.text === "string" && out.text.trim()) {
        chunks.push(out.text);
      } else if (Array.isArray(out.content)) {
        for (const part of out.content) {
          if (typeof part.text === "string" && part.text.trim()) {
            chunks.push(part.text);
          }
        }
      }
    }
    if (chunks.length > 0) {
      return chunks.join("").trim();
    }
  }

  return null;
}

export interface GenerateStructuredJsonOptions {
  prompt: string;
  schema: Record<string, unknown>;
  timeoutMs?: number;
  retryBackoffMs?: number;
}

/**
 * Calls the Gemini Interactions API (`ai.interactions.create()`) requesting
 * structured JSON output with a strict <= 15s timeout and at most 1 retry
 * (2.5s backoff) ONLY for HTTP 429 or 503.
 * Returns `null` cleanly when unconfigured, timed out, or failed.
 */
export async function generateStructuredJson({
  prompt,
  schema,
  timeoutMs = GEMINI_TIMEOUT_MS,
  retryBackoffMs = GEMINI_RETRY_BACKOFF_MS,
}: GenerateStructuredJsonOptions): Promise<unknown | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return null;
  }

  const effectiveTimeoutMs = Math.min(GEMINI_TIMEOUT_MS, Math.max(1_000, timeoutMs));
  const ai = new GoogleGenAI({ apiKey });
  const model = getGeminiModel();

  for (let attempt = 0; attempt <= GEMINI_MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), effectiveTimeoutMs);

    try {
      const interaction = await ai.interactions.create(
        {
          model,
          input: prompt,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema,
          },
        },
        {
          timeout: effectiveTimeoutMs,
          signal: controller.signal,
        }
      );

      const rawText = extractTextFromInteraction(interaction);
      if (!rawText) {
        return null;
      }

      return JSON.parse(rawText);
    } catch (err) {
      const shouldRetry =
        attempt < GEMINI_MAX_RETRIES && isRetryableStatusError(err);
      const message = err instanceof Error ? err.message : "unknown error";

      if (shouldRetry) {
        console.warn(
          `[gemini] retryable error (${message}); retrying once in ${retryBackoffMs}ms`
        );
        await sleep(retryBackoffMs);
        continue;
      }

      console.warn(`[gemini] structured generation fallback: ${message}`);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}
