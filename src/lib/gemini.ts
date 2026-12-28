import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const FALLBACK_GEMINI_MODEL = "gemini-2.5-flash";
export const GEMINI_TIMEOUT_MS = 15_000;
export const GEMINI_RETRY_BACKOFF_MS = 2_000;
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

export function getGeminiFallbackModel(): string {
  const model = (process.env.GEMINI_FALLBACK_MODEL || "").trim();
  return model.length > 0 ? model : FALLBACK_GEMINI_MODEL;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}

function isRetryableStatusError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const e = err as { status?: unknown; code?: unknown; message?: unknown };
  const status =
    typeof e.status === "number"
      ? e.status
      : typeof e.code === "number"
        ? e.code
        : null;
  if (status === 429 || status === 503) {
    return true;
  }
  const message = typeof e.message === "string" ? e.message : "";
  return /\b(429|503|RESOURCE_EXHAUSTED|UNAVAILABLE)\b/i.test(message);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  return trimmed;
}

async function callModelStructuredJson(
  ai: GoogleGenAI,
  model: string,
  prompt: string,
  schema: Record<string, unknown>,
  timeoutMs: number
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        abortSignal: controller.signal,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      console.warn("[gemini] empty response text", { model });
      return null;
    }

    return JSON.parse(stripJsonFences(rawText));
  } finally {
    clearTimeout(timer);
  }
}

export interface GenerateStructuredJsonOptions {
  prompt: string;
  schema: Record<string, unknown>;
  timeoutMs?: number;
  retryBackoffMs?: number;
}

/**
 * Calls the Gemini API (`ai.models.generateContent()`) requesting structured
 * JSON output. Retries once on 429/503, then falls back once to
 * `GEMINI_FALLBACK_MODEL` (default: `gemini-2.5-flash`) before returning `null`.
 */
export async function generateStructuredJson({
  prompt,
  schema,
  timeoutMs = GEMINI_TIMEOUT_MS,
  retryBackoffMs = GEMINI_RETRY_BACKOFF_MS,
}: GenerateStructuredJsonOptions): Promise<unknown | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.warn("[gemini] missing GOOGLE_API_KEY / GEMINI_API_KEY");
    return null;
  }

  const effectiveTimeoutMs = Math.min(
    GEMINI_TIMEOUT_MS,
    Math.max(1_000, timeoutMs)
  );
  const ai = new GoogleGenAI({ apiKey });
  const primaryModel = getGeminiModel();
  const fallbackModel = getGeminiFallbackModel();

  let lastErr: unknown = null;

  for (let attempt = 0; attempt <= GEMINI_MAX_RETRIES; attempt += 1) {
    try {
      return await callModelStructuredJson(
        ai,
        primaryModel,
        prompt,
        schema,
        effectiveTimeoutMs
      );
    } catch (err) {
      lastErr = err;
      const shouldRetry =
        attempt < GEMINI_MAX_RETRIES && isRetryableStatusError(err);
      const message = err instanceof Error ? err.message : String(err);

      if (shouldRetry) {
        console.warn(
          `[gemini] retryable error on ${primaryModel} (${message}); retrying once in ${retryBackoffMs}ms`
        );
        await sleep(retryBackoffMs);
        continue;
      }

      console.warn(
        `[gemini] primary model ${primaryModel} failed: ${message}`
      );
      break;
    }
  }

  // Fallback único a un modelo secundario si hubo 503/429
  if (
    isRetryableStatusError(lastErr) &&
    fallbackModel &&
    fallbackModel !== primaryModel
  ) {
    try {
      console.warn(
        `[gemini] trying fallback model ${fallbackModel} after ${primaryModel} failed`
      );
      return await callModelStructuredJson(
        ai,
        fallbackModel,
        prompt,
        schema,
        effectiveTimeoutMs
      );
    } catch (fallbackErr) {
      const fbMsg =
        fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
      console.warn(
        `[gemini] fallback model ${fallbackModel} also failed: ${fbMsg}`
      );
    }
  }

  return null;
}