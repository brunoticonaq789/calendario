import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_TIMEOUT_MS = 15_000;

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
}

/**
 * Calls the Gemini Interactions API (`ai.interactions.create()`) requesting
 * structured JSON output with a strict 15-second timeout.
 * Server-side only — never uses NEXT_PUBLIC_ keys.
 * Returns `null` cleanly when unconfigured, timed out, rate-limited (429), or invalid.
 */
export async function generateStructuredJson({
  prompt,
  schema,
  timeoutMs = GEMINI_TIMEOUT_MS,
}: GenerateStructuredJsonOptions): Promise<unknown | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return null;
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = getGeminiModel();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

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
        timeout: timeoutMs,
        signal: controller.signal,
      }
    );

    const rawText = extractTextFromInteraction(interaction);
    if (!rawText) {
      return null;
    }

    return JSON.parse(rawText);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    console.warn(`[gemini] structured generation fallback: ${message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
