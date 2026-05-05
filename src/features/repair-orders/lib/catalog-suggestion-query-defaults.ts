/** Page size for one-shot catalog fetches in the suggestion pipeline. */
export const SUGGESTION_CATALOG_LIMIT = 20;

/** Optional franchise / enterprise slug for GET /services (legacy query param). */
export function getSuggestionEnterpriseParam(): string | undefined {
  const v = process.env.NEXT_PUBLIC_AUTOLEAP_ENTERPRISE?.trim();
  return v || undefined;
}
