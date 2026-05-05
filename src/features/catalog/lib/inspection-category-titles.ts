import type { CatalogInspectionRow } from "@/features/catalog/lib/catalog-api-types";

/** Builds sorted unique category labels from inspection rows (for filter dropdown options). */
export function uniqueInspectionCategoryTitles(rows: CatalogInspectionRow[]): string[] {
  const set = new Set<string>();
  for (const row of rows) {
    const c = row.category;
    const slices = Array.isArray(c) ? c : c ? [c] : [];
    for (const s of slices) {
      const title = s.title?.trim() || s.titleFR?.trim();
      if (title) set.add(title);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
