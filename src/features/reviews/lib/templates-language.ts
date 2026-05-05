/** Map app locale to AutoLeap template language code. */
export function localeToTemplatesLanguage(locale: string): string {
  if (locale.startsWith("fr")) return "FR";
  return "EN";
}
