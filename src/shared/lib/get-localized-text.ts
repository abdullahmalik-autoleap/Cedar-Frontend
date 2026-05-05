export function getLocalizedText(
  englishText: string | null | undefined,
  frenchText: string | null | undefined,
  locale: string,
  spanishText?: string | null | undefined
): string {
  const english = englishText?.trim();
  const french = frenchText?.trim();
  const spanish = spanishText?.trim();

  if (locale.startsWith("fr")) {
    return french || english || spanish || "—";
  }
  if (locale.startsWith("es")) {
    return spanish || english || french || "—";
  }
  return english || french || spanish || "—";
}
