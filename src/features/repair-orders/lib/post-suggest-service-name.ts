const MAX_TITLES = 20;
const MAX_TITLE_LEN = 200;

function normalizeLineTitlesForRequest(raw: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of raw) {
    const s = t.trim().slice(0, MAX_TITLE_LEN);
    if (s.length === 0) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= MAX_TITLES) break;
  }
  return out;
}

export type SuggestServiceNameLocale = "en" | "fr";

/**
 * Calls the authenticated route handler to suggest a grouped service header name.
 * Returns null on failure or missing configuration — callers keep the fallback title.
 */
export async function postSuggestServiceName(params: {
  lineTitles: string[];
  locale?: string;
}): Promise<string | null> {
  const lineTitles = normalizeLineTitlesForRequest(params.lineTitles);
  if (lineTitles.length === 0) return null;

  const localeLower = params.locale?.toLowerCase() ?? "en";
  const locale: SuggestServiceNameLocale = localeLower.startsWith("fr") ? "fr" : "en";

  try {
    const response = await fetch("/api/repair-orders/suggest-service-name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lineTitles, locale }),
    });

    const payload = (await response.json()) as { serviceName?: string };

    if (!response.ok || typeof payload.serviceName !== "string") {
      return null;
    }

    const name = payload.serviceName.trim();
    return name.length > 0 ? name : null;
  } catch {
    return null;
  }
}
