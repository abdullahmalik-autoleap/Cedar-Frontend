/**
 * Extracts the leaf (last) segment from a delimited category hierarchy.
 *
 * Handles both `/` and `>` separators commonly used in category strings.
 * e.g. "Brake > Disc Pads > Disc Brake Pad Set" → "Disc Brake Pad Set"
 *      "Oil, Fluids and Chemicals/Engine Oil"    → "Engine Oil"
 *
 * @returns The trimmed leaf category, or the fallback if the input is empty/nullish.
 */
export function formatCategory(
  raw: string | null | undefined,
  fallback = "—"
): string {
  if (!raw) return fallback;

  const separator = raw.includes("/") ? "/" : raw.includes(">") ? ">" : null;
  if (!separator) return raw.trim() || fallback;

  const leaf = raw.split(separator).pop();
  return leaf?.trim() || fallback;
}
