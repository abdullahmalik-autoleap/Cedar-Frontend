import type {
  MotorBulletinDetailRaw,
  MotorContentListItemRaw,
  MotorProcedureDetailRaw,
  MotorWiringDocumentRaw,
} from "./motor-types";

const LIST_ARRAY_KEYS = [
  "fluids",
  "records",
  "items",
  "data",
  "procedures",
  "wirings",
  "bulletins",
  "specifications",
] as const;

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function isListItemRaw(x: unknown): x is MotorContentListItemRaw {
  if (!isRecord(x)) return false;
  return typeof x.displayName === "string";
}

function normalizeListRow(
  row: MotorContentListItemRaw,
  index: number
): MotorContentListItemRaw {
  const id =
    typeof row.applicationId === "string" && row.applicationId.length > 0
      ? row.applicationId
      : `row-${index}-${row.displayName?.slice(0, 24) ?? ""}`;
  const rec = row as Record<string, unknown>;
  const qualifierRaw =
    typeof row.qualifier === "string"
      ? row.qualifier
      : typeof rec.Qualifier === "string"
        ? rec.Qualifier
        : undefined;
  const qualifier =
    qualifierRaw != null && qualifierRaw.trim().length > 0
      ? qualifierRaw.trim()
      : undefined;
  const next: MotorContentListItemRaw = { ...row, applicationId: id };
  if (qualifier !== undefined) next.qualifier = qualifier;
  return next;
}

/**
 * Normalize heterogeneous Motor list responses into rows we can render.
 */
export function extractMotorListItems(response: unknown): MotorContentListItemRaw[] {
  let raw: unknown[] = [];
  if (Array.isArray(response)) {
    raw = response;
  } else if (isRecord(response)) {
    for (const key of LIST_ARRAY_KEYS) {
      const v = response[key];
      if (Array.isArray(v)) {
        raw.push(...v);
      }
    }
  }
  return raw.filter(isListItemRaw).map(normalizeListRow);
}

export function pickPrimaryLink(item: MotorContentListItemRaw): string | undefined {
  const l = item.links;
  if (typeof l === "string" && l.length > 0) return l;
  if (Array.isArray(l) && l.length > 0 && typeof l[0] === "string") return l[0];
  return undefined;
}

function mergeMotorListGroupKey(item: MotorContentListItemRaw, index: number): string {
  const cat = (item.category ?? "").trim();
  const name = (item.displayName ?? "").trim();
  if (name.length > 0) return `${cat}\0${name}`;
  if (typeof item.applicationId === "string" && item.applicationId.length > 0) {
    return `\0id:${item.applicationId}`;
  }
  const link = pickPrimaryLink(item);
  if (link && link.length > 0) return `\0link:${link}`;
  return `\0idx:${index}`;
}

function mergeSameDisplayNameBucket(bucket: MotorContentListItemRaw[]): MotorContentListItemRaw[] {
  const byQualifier = new Map<string, MotorContentListItemRaw[]>();
  for (const row of bucket) {
    const q = (row.qualifier ?? "").trim();
    const arr = byQualifier.get(q);
    if (arr) arr.push(row);
    else byQualifier.set(q, [row]);
  }

  const out: MotorContentListItemRaw[] = [];
  for (const [q, rows] of byQualifier) {
    if (rows.length === 1) {
      const only = rows[0];
      if (only) out.push(only);
      continue;
    }
    const best = rows.reduce((a, b) =>
      (b.documentCount ?? 0) > (a.documentCount ?? 0) ? b : a
    );
    const mergedIds = [
      ...new Set(
        rows
          .map((g) => g.applicationId)
          .filter((id): id is string => typeof id === "string" && id.length > 0)
      ),
    ];
    const baseName = (best.displayName ?? "").trim();
    if (q.length > 0) {
      out.push({
        ...best,
        displayName: `${baseName} (${q})`,
        qualifier: undefined,
        mergedApplicationIds: mergedIds.length > 1 ? mergedIds : undefined,
      });
    } else {
      out.push({
        ...best,
        mergedApplicationIds: mergedIds.length > 1 ? mergedIds : undefined,
      });
    }
  }
  return out;
}

/**
 * Collapse MOTOR list rows that share the same display name (multiple Applications per base vehicle).
 * Rows with different qualifiers become separate list entries; duplicate application ids merge within each qualifier bucket.
 */
export function mergeMotorListItems(items: MotorContentListItemRaw[]): MotorContentListItemRaw[] {
  const groups = new Map<string, MotorContentListItemRaw[]>();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item === undefined) continue;
    const key = mergeMotorListGroupKey(item, i);
    const arr = groups.get(key);
    if (arr) arr.push(item);
    else groups.set(key, [item]);
  }

  const out: MotorContentListItemRaw[] = [];
  for (const group of groups.values()) {
    if (group.length === 1) {
      const single = group[0];
      if (single) out.push(single);
      continue;
    }
    out.push(...mergeSameDisplayNameBucket(group));
  }
  return out;
}

export function scoreMatch(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  if (t.includes(q)) return 10;
  const words = q.split(/\s+/).filter((w) => w.length > 1);
  let n = 0;
  for (const w of words) {
    if (t.includes(w)) n += 1;
  }
  return n;
}

export function rankByServiceTitle<
  T extends { displayName?: string; description?: string },
>(items: T[], serviceTitle: string): T[] {
  if (!serviceTitle.trim()) return [...items];
  return [...items].sort((a, b) => {
    const sa =
      scoreMatch(`${a.displayName ?? ""} ${a.description ?? ""}`, serviceTitle);
    const sb =
      scoreMatch(`${b.displayName ?? ""} ${b.description ?? ""}`, serviceTitle);
    return sb - sa;
  });
}

/** Sentinel when `category` is missing; map to a localized label in the UI. */
export const MOTOR_PROCEDURE_CATEGORY_UNCATEGORIZED = "__uncategorized__" as const;

export interface MotorProcedureCategorySection {
  categoryKey: string;
  items: MotorContentListItemRaw[];
}

function alphabeticalByDisplayName(a: MotorContentListItemRaw, b: MotorContentListItemRaw): number {
  return (a.displayName ?? "").localeCompare(b.displayName ?? "", undefined, { sensitivity: "base" });
}

/**
 * Group Motor procedures by API `category`, sort groups alphabetically,
 * and sort items alphabetically within each group.
 * Uncategorized items are pushed to the end.
 */
export function groupMotorProceduresByCategory(
  items: MotorContentListItemRaw[]
): MotorProcedureCategorySection[] {
  const sections: MotorProcedureCategorySection[] = [];
  const indexByKey = new Map<string, number>();

  for (const item of items) {
    const raw = item.category;
    const trimmed =
      typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : "";
    const key =
      trimmed.length > 0 ? trimmed : MOTOR_PROCEDURE_CATEGORY_UNCATEGORIZED;

    let idx = indexByKey.get(key);
    if (idx === undefined) {
      idx = sections.length;
      indexByKey.set(key, idx);
      sections.push({ categoryKey: key, items: [] });
    }
    const section = sections[idx];
    if (section) {
      section.items.push(item);
    }
  }

  for (const section of sections) {
    section.items.sort(alphabeticalByDisplayName);
  }

  sections.sort((a, b) => {
    if (a.categoryKey === MOTOR_PROCEDURE_CATEGORY_UNCATEGORIZED) return 1;
    if (b.categoryKey === MOTOR_PROCEDURE_CATEGORY_UNCATEGORIZED) return -1;
    return a.categoryKey.localeCompare(b.categoryKey, undefined, { sensitivity: "base" });
  });

  return sections;
}

function isProcedureDetail(x: unknown): x is MotorProcedureDetailRaw {
  return isRecord(x) && typeof x.displayName === "string";
}

export function extractProcedureDetails(response: unknown): MotorProcedureDetailRaw[] {
  if (Array.isArray(response)) {
    return response.filter(isProcedureDetail);
  }
  if (!isRecord(response)) return [];
  const inner = response.response;
  if (Array.isArray(inner)) return inner.filter(isProcedureDetail);
  return [];
}

function isWiringDoc(x: unknown): x is MotorWiringDocumentRaw {
  return isRecord(x) && (typeof x.document === "string" || typeof x.documentId === "string");
}

function dedupeMotorDiagramDocs(docs: MotorWiringDocumentRaw[]): MotorWiringDocumentRaw[] {
  const seen = new Set<string>();
  return docs.filter((d) => {
    const id =
      typeof d.documentId === "string" && d.documentId.length > 0
        ? `id:${d.documentId}`
        : typeof d.document === "string" && d.document.length > 0
          ? `doc:${d.document.slice(0, 96)}`
          : "";
    if (!id) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

/** Collect diagram documents embedded on procedure detail rows (Motor direct or BFF). */
export function extractProcedureDiagramDocumentsFromRows(
  rows: MotorProcedureDetailRaw[]
): MotorWiringDocumentRaw[] {
  const out: MotorWiringDocumentRaw[] = [];
  for (const row of rows) {
    const docs = row.documents;
    if (!Array.isArray(docs)) continue;
    for (const d of docs) {
      if (isWiringDoc(d)) out.push(d);
    }
  }
  return dedupeMotorDiagramDocs(out);
}

/**
 * Illustrations returned alongside procedure HTML (same document shape as wiring diagrams).
 * Reads `documents` on procedure rows plus top-level `documents` on the response envelope.
 */
export function extractProcedureDiagramDocuments(
  response: unknown
): MotorWiringDocumentRaw[] {
  const out: MotorWiringDocumentRaw[] = [];
  for (const row of extractProcedureDetails(response)) {
    const docs = row.documents;
    if (!Array.isArray(docs)) continue;
    for (const d of docs) {
      if (isWiringDoc(d)) out.push(d);
    }
  }
  if (isRecord(response)) {
    const direct = response.documents;
    if (Array.isArray(direct)) {
      for (const d of direct) {
        if (isWiringDoc(d)) out.push(d);
      }
    }
    const wrapped = response.response;
    if (isRecord(wrapped) && Array.isArray(wrapped.documents)) {
      for (const d of wrapped.documents) {
        if (isWiringDoc(d)) out.push(d);
      }
    }
  }
  return dedupeMotorDiagramDocs(out);
}

export function extractWiringDocuments(response: unknown): MotorWiringDocumentRaw[] {
  if (Array.isArray(response)) {
    return response.filter(isWiringDoc);
  }
  if (!isRecord(response)) return [];
  for (const key of ["documents", "response", "data"] as const) {
    const v = response[key];
    if (Array.isArray(v)) return v.filter(isWiringDoc);
  }
  return [];
}

function isBulletinDetail(x: unknown): x is MotorBulletinDetailRaw {
  return (
    isRecord(x) &&
    (typeof x.document === "string" ||
      typeof x.name === "string" ||
      typeof x.documentId === "string")
  );
}

export function extractBulletinDetails(response: unknown): MotorBulletinDetailRaw[] {
  if (Array.isArray(response)) {
    return response.filter(isBulletinDetail);
  }
  if (!isRecord(response)) return [];
  const inner = response.response;
  if (Array.isArray(inner)) return inner.filter(isBulletinDetail);
  return [];
}

/** Strip wrapper tags for assistant context — keep inner HTML for iframe display. */
export function procedureHtmlForDisplay(html: string): string {
  return html
    .replace(/<\/?MOTOR_Procedure[^>]*>/gi, "")
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .trim();
}
