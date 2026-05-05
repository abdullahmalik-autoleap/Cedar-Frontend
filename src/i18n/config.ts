export const locales = ["en-CA", "fr-CA", "en-US", "es-US"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en-CA";

export const currencyMap: Record<Locale, string> = {
  "en-CA": "CAD",
  "fr-CA": "CAD",
  "en-US": "USD",
  "es-US": "USD",
};

/** Resolve the ISO 4217 currency code for a given locale string. */
export function getCurrencyCode(locale: string): string {
  if (locale in currencyMap) return currencyMap[locale as Locale];
  return defaultLocale === "en-US" ? "USD" : "CAD";
}
