import type {
  MotorContentListItemRaw,
  MotorDirectApiEnvelope,
  MotorDirectApplicationSummary,
  MotorDirectImageBlob,
  MotorDirectImageDetailBody,
  MotorDirectProcedureDetailBody,
  MotorDirectSummariesBody,
  MotorProcedureDetailRaw,
  MotorWiringDocumentRaw,
} from "./motor-types";

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function unwrapMotorBody<T = unknown>(json: unknown): T | undefined {
  if (!isRecord(json)) return undefined;
  const env = json as MotorDirectApiEnvelope<T>;
  return env.Body as T | undefined;
}

export function extractMotorDirectSummariesBody(json: unknown): MotorDirectSummariesBody | undefined {
  return unwrapMotorBody<MotorDirectSummariesBody>(json);
}

export function extractMotorDirectProcedureDetailBody(
  json: unknown
): MotorDirectProcedureDetailBody | undefined {
  return unwrapMotorBody<MotorDirectProcedureDetailBody>(json);
}

export function extractMotorDirectImageDetailBody(json: unknown): MotorDirectImageDetailBody | undefined {
  return unwrapMotorBody<MotorDirectImageDetailBody>(json);
}

/** Category may be a plain string OR an object `{ Article: string; ID: number }`. */
function extractCategoryArticle(val: unknown): string | undefined {
  if (typeof val === "string" && val.trim().length > 0) return val.trim();
  if (isRecord(val)) {
    const article = (val as Record<string, unknown>).Article ?? (val as Record<string, unknown>).article;
    if (typeof article === "string" && article.trim().length > 0) return article.trim();
  }
  return undefined;
}

function firstCategoryName(row: MotorDirectApplicationSummary): string | undefined {
  const cats = row.Categories ?? row.categories;
  if (!Array.isArray(cats) || cats.length === 0) return undefined;
  const c0 = cats[0];
  if (!isRecord(c0)) return undefined;
  const n = c0.Name ?? c0.name;
  return typeof n === "string" && n.trim().length > 0 ? n.trim() : undefined;
}

function procedureDetailHref(baseVehicleId: string, applicationId: string): string {
  return `/v1/Information/Vehicles/Attributes/BaseVehicleID/${baseVehicleId}/Content/Details/Of/ServiceProcedures/${applicationId}`;
}

function linksFromSummary(row: MotorDirectApplicationSummary, baseVehicleId: string): string[] {
  const rawLinks = row.Links ?? row.links;
  if (Array.isArray(rawLinks)) {
    const hrefs = rawLinks
      .map((l) => (isRecord(l) ? (l.Href ?? l.href) : undefined))
      .filter((h): h is string => typeof h === "string" && h.length > 0);
    if (hrefs.length > 0) return hrefs;
  }
  const rec = row as Record<string, unknown>;
  const appId =
    row.ApplicationID ??
    row.applicationId ??
    (typeof rec.ApplicationId === "number" ? rec.ApplicationId : undefined);
  if (typeof appId === "number") {
    return [procedureDetailHref(baseVehicleId, String(appId))];
  }
  return [];
}

export function motorApplicationsToContentListItems(
  summariesBody: MotorDirectSummariesBody | undefined,
  baseVehicleId: string
): MotorContentListItemRaw[] {
  const apps =
    summariesBody?.Applications ??
    summariesBody?.applications ??
    (Array.isArray(summariesBody) ? summariesBody : undefined);
  if (!Array.isArray(apps)) return [];

  return apps.map((row, index) => {
    const r = row as MotorDirectApplicationSummary;
    const displayName =
      (typeof r.DisplayName === "string" ? r.DisplayName : undefined) ??
      (typeof r.displayName === "string" ? r.displayName : undefined) ??
      "";
    const description =
      (typeof r.Description === "string" ? r.Description : undefined) ??
      (typeof r.description === "string" ? r.description : undefined) ??
      "";
    const qualifierRaw =
      (typeof r.Qualifier === "string" ? r.Qualifier : undefined) ??
      (typeof r.qualifier === "string" ? r.qualifier : undefined) ??
      "";
    const qualifier =
      qualifierRaw.trim().length > 0 ? qualifierRaw.trim() : undefined;
    const rec = r as Record<string, unknown>;
    const appIdRaw: unknown = r.ApplicationID ?? r.applicationId ?? rec.ApplicationId;
    let applicationId: string;
    if (typeof appIdRaw === "number") {
      applicationId = String(appIdRaw);
    } else if (typeof appIdRaw === "string" && appIdRaw.length > 0) {
      applicationId = appIdRaw;
    } else {
      applicationId = `motor-row-${index}-${displayName.slice(0, 24)}`;
    }
    const links = linksFromSummary(r, baseVehicleId);
    const category = extractCategoryArticle(r.Category) ??
      extractCategoryArticle(r.category) ??
      (typeof r.categoryName === "string" ? r.categoryName : undefined) ??
      firstCategoryName(r);
    const documentCount =
      typeof r.DocumentCount === "number"
        ? r.DocumentCount
        : typeof r.documentCount === "number"
          ? r.documentCount
          : undefined;

    const item: MotorContentListItemRaw = {
      applicationId,
      displayName,
      description,
      links: links.length > 0 ? links : undefined,
      documentCount,
    };
    if (category) item.category = category;
    if (qualifier !== undefined) item.qualifier = qualifier;
    return item;
  });
}

function blobToWiringDoc(
  blob: MotorDirectImageBlob,
  caption: string,
  index: number
): MotorWiringDocumentRaw | null {
  const raw =
    (typeof blob.image === "string" ? blob.image : undefined) ??
    (typeof blob.Image === "string" ? blob.Image : undefined);
  if (!raw || raw.length === 0) return null;
  const blobRec = blob as Record<string, unknown>;
  const looseDocId = blobRec.documentID;
  const documentId =
    blob.documentId ??
    blob.DocumentID ??
    (typeof looseDocId === "string" || typeof looseDocId === "number" ? looseDocId : undefined);
  const format =
    (typeof blob.format === "string" ? blob.format : undefined) ??
    (typeof blob.Format === "string" ? blob.Format : undefined) ??
    "image/jpeg";
  return {
    documentId: documentId != null ? String(documentId) : undefined,
    caption: caption.length > 0 ? caption : `${index + 1}`,
    format,
    sequence: index + 1,
    document: raw,
  };
}

export function motorImageDetailToWiringDocuments(
  detailBody: MotorDirectImageDetailBody | undefined,
  captionBase: string
): MotorWiringDocumentRaw[] {
  if (!detailBody) return [];
  const images = detailBody.images ?? detailBody.Images;
  if (!Array.isArray(images)) return [];
  const out: MotorWiringDocumentRaw[] = [];
  images.forEach((im, idx) => {
    const cap = captionBase.length > 0 ? `${captionBase} (${idx + 1})` : "";
    const doc = blobToWiringDoc(im as MotorDirectImageBlob, cap, idx);
    if (doc) out.push(doc);
  });
  return out;
}

/** Normalize MOTOR procedure detail `Body` into {@link MotorProcedureDetailRaw} rows. */
export function motorDirectProcedureDetailToRawRows(
  body: MotorDirectProcedureDetailBody | undefined
): MotorProcedureDetailRaw[] {
  if (!body) return [];
  const normalize = (a: Record<string, unknown>): MotorProcedureDetailRaw => {
    const displayName =
      (typeof a.displayName === "string" ? a.displayName : undefined) ??
      (typeof a.DisplayName === "string" ? a.DisplayName : undefined) ??
      "";
    const html =
      (typeof a.html === "string" ? a.html : undefined) ??
      (typeof a.Html === "string" ? a.Html : undefined) ??
      (typeof a.Content === "string" ? a.Content : undefined) ??
      (typeof a.content === "string" ? a.content : undefined) ??
      "";
    const docs = a.documents ?? a.Documents;
    return {
      displayName,
      html,
      documents: docs,
    };
  };
  const single = body.Application ?? body.application;
  if (isRecord(single)) return [normalize(single)];
  const apps = body.Applications ?? body.applications;
  if (!Array.isArray(apps)) return [];
  return apps.filter(isRecord).map((a) => normalize(a));
}
