import { useMemo, type ReactNode } from "react";

export interface HighlightedTextProps {
  /** Text to render. Falls back to `fallback` when empty. */
  text: string | null | undefined;
  /** Search needle. Empty / nullish leaves the text unchanged. */
  query?: string | null;
  /** Optional rendering when `text` is empty. Defaults to an em-dash. */
  fallback?: ReactNode;
  /**
   * Match mode. `"any"` (default) highlights every occurrence of `query`
   * inside the text. `"prefix"` highlights only when the text starts with
   * the query (useful for catalog name lookups).
   */
  mode?: "any" | "prefix";
}

const ESCAPE_REGEX = /[.*+?^${}()|[\]\\]/g;

function escapeRegExp(value: string): string {
  return value.replace(ESCAPE_REGEX, "\\$&");
}

/**
 * Renders `text` and wraps any occurrence of `query` in an amber-toned
 * `<mark>` so search matches stand out without disrupting the surrounding
 * typography. Highlighting is case-insensitive and preserves the original
 * casing of the source string.
 */
export function HighlightedText({
  text,
  query,
  fallback = "—",
  mode = "any",
}: HighlightedTextProps) {
  const value = text ?? "";

  const segments = useMemo(() => {
    const trimmed = (query ?? "").trim();
    if (!value) return [];
    if (!trimmed) return [{ match: false, value }];

    if (mode === "prefix") {
      if (value.toLowerCase().startsWith(trimmed.toLowerCase())) {
        return [
          { match: true, value: value.slice(0, trimmed.length) },
          { match: false, value: value.slice(trimmed.length) },
        ].filter((s) => s.value.length > 0);
      }
      return [{ match: false, value }];
    }

    const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
    return value.split(regex).map((part) => ({
      match: part.toLowerCase() === trimmed.toLowerCase() && part.length > 0,
      value: part,
    }));
  }, [value, query, mode]);

  if (!value) return <>{fallback}</>;

  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? (
          <mark
            key={index}
            className="rounded-[3px] bg-amber-100/80 px-0.5 font-semibold text-amber-700 dark:bg-amber-400/20 dark:text-amber-300"
          >
            {segment.value}
          </mark>
        ) : (
          <span key={index}>{segment.value}</span>
        ),
      )}
    </>
  );
}
