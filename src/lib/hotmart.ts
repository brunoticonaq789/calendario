import type { Locale } from "@/models/schemas/common.schema";

export interface BuildHotmartCheckoutUrlInput {
  locale: Locale;
  draftToken: string;
  name?: string | null;
  email?: string | null;
  baseUrlOverride?: string | null;
}

/**
 * Returns the configured Hotmart checkout base URL for the requested locale.
 */
export function getHotmartBaseUrl(locale: Locale): string {
  const url =
    locale === "pt-BR"
      ? process.env.NEXT_PUBLIC_HOTMART_URL_PT
      : process.env.NEXT_PUBLIC_HOTMART_URL_ES;
  return (url ?? "").trim();
}

/**
 * Builds the Hotmart checkout URL passing `xcod=<draft_token>` (and optional
 * prefilled `name`/`email`), safely handling base URLs that already contain `?`.
 * Returns `null` if no base checkout URL is configured.
 */
export function buildHotmartCheckoutUrl({
  locale,
  draftToken,
  name,
  email,
  baseUrlOverride,
}: BuildHotmartCheckoutUrlInput): string | null {
  const rawBase = (baseUrlOverride ?? getHotmartBaseUrl(locale)).trim();
  if (!rawBase) {
    return null;
  }

  const trimmedToken = draftToken.trim();
  if (!trimmedToken) {
    return null;
  }

  const params: string[] = [`xcod=${encodeURIComponent(trimmedToken)}`];

  const trimmedName = name?.trim();
  if (trimmedName) {
    params.push(`name=${encodeURIComponent(trimmedName)}`);
  }

  const trimmedEmail = email?.trim();
  if (trimmedEmail) {
    params.push(`email=${encodeURIComponent(trimmedEmail)}`);
  }

  // Strip trailing '?' or '&' before joining query parameters
  const cleanedBase = rawBase.replace(/[?&]+$/, "");
  const separator = cleanedBase.includes("?") ? "&" : "?";
  return `${cleanedBase}${separator}${params.join("&")}`;
}
