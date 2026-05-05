/**
 * Parses user-visible text from errors thrown by `autoleapRequest` when the
 * body includes `{ "error": "..." }`.
 */
export function getAutoleapUserErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const sep = " — ";
  const idx = err.message.indexOf(sep);
  if (idx === -1) {
    return err.message.length > 0 && err.message.length < 220 ? err.message : fallback;
  }
  const jsonPart = err.message.slice(idx + sep.length).trim();
  try {
    const parsed = JSON.parse(jsonPart) as { error?: string | null };
    if (typeof parsed.error === "string" && parsed.error.length > 0) {
      return parsed.error;
    }
  } catch {
    /* not JSON */
  }
  return fallback;
}
