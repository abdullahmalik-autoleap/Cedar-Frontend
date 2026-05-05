import type {
  CatalogItemCategory,
  CatalogServiceCategoryPayload,
  CatalogServiceDetail,
  CatalogServiceInspectionPayload,
  CatalogServiceItemPayload,
  CatalogServiceTagPayload,
  CatalogServiceTotal,
  CreateCatalogServicePayload,
  UpdateCatalogServicePayload,
} from "@/features/catalog/lib/catalog-api-types";
import type { ServiceAddCatalogRow } from "@/features/repair-orders/lib/service-add-line-types";

export interface CannedServiceBuilderLine {
  clientId: string;
  itemId?: string;
  type: string;
  discountType?: "percentage" | "value";
  discountValue?: number;
  title: string;
  titleFR: string;
  description: string;
  descriptionFR: string;
  code: string;
  count: number;
  price: number;
  cost: number;
  subTotal: number;
  isTaxable: boolean;
  commissionable: boolean;
  displayDescOnOrder: boolean;
  displayHoursOnOrder: boolean;
  status: boolean;
  category?: CatalogItemCategory;
  tags: CatalogServiceTagPayload[];
  source: CatalogServiceItemPayload;
}

export interface CannedServiceBuilderValues {
  id: string | null;
  title: string;
  titleFR: string;
  titleES: string;
  status: boolean;
  notes: string;
  category?: CatalogServiceCategoryPayload;
  tags: CatalogServiceTagPayload[];
  inspection?: CatalogServiceInspectionPayload | null;
  lines: CannedServiceBuilderLine[];
}

function createLineClientId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function normalizeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function normalizeTags(input: unknown): CatalogServiceTagPayload[] {
  if (!Array.isArray(input)) return [];
  const normalized: CatalogServiceTagPayload[] = [];
  for (const tag of input) {
    if (tag == null || typeof tag !== "object") continue;
    const record = tag as CatalogServiceTagPayload;
    if (!record.name) continue;
    normalized.push({
      categoryId: record.categoryId,
      name: record.name,
      tagType: record.tagType,
    });
  }
  return normalized;
}

function lineSubTotal(price: number, count: number): number {
  return Math.round(price * count * 100) / 100;
}

function normalizeLine(line: CatalogServiceItemPayload): CannedServiceBuilderLine {
  const count = normalizeNumber(line.count, 1);
  const discountType =
    line.discountType === "value" ? "value" : line.discountType === "percentage" ? "percentage" : undefined;
  const discountValue = normalizeNumber(line.discountValue, 0);
  const price = normalizeNumber(
    line.price,
    normalizeString(line.type) === "discount" && discountType === "value" ? discountValue : 0
  );
  const cost = normalizeNumber(line.cost, 0);
  const subTotal = normalizeNumber(line.subTotal, lineSubTotal(price, count));
  return {
    clientId: createLineClientId(),
    itemId: typeof line.itemId === "string" ? line.itemId : undefined,
    type: normalizeString(line.type) || "part",
    discountType,
    discountValue: discountType ? discountValue : undefined,
    title: normalizeString(line.title),
    titleFR: normalizeString(line.titleFR),
    description: normalizeString(line.description),
    descriptionFR: normalizeString(line.descriptionFR),
    code: normalizeString(line.code),
    count,
    price,
    cost,
    subTotal,
    isTaxable: line.isTaxable ?? true,
    commissionable: line.commissionable ?? true,
    displayDescOnOrder: line.displayDescOnOrder ?? true,
    displayHoursOnOrder: line.displayHoursOnOrder ?? true,
    status: line.status ?? true,
    category: line.category,
    tags: normalizeTags(line.tags),
    source: line,
  };
}

function emptyBuilderValues(): CannedServiceBuilderValues {
  return {
    id: null,
    title: "",
    titleFR: "",
    titleES: "",
    status: true,
    notes: "",
    category: undefined,
    tags: [],
    inspection: null,
    lines: [],
  };
}

export function mapServiceDetailToBuilderValues(detail?: CatalogServiceDetail | null): CannedServiceBuilderValues {
  if (!detail) return emptyBuilderValues();
  return {
    id: detail._id,
    title: normalizeString(detail.title),
    titleFR: normalizeString(detail.titleFR),
    titleES: normalizeString((detail as Record<string, unknown>).titleES as string | undefined),
    status: detail.status ?? true,
    notes: normalizeString(detail.notes),
    category: detail.category,
    tags: normalizeTags(detail.tags),
    inspection: detail.inspection ?? null,
    lines: (detail.items ?? []).map((line) => normalizeLine(line)),
  };
}

export function mapCatalogRowToBuilderLine(row: ServiceAddCatalogRow): CannedServiceBuilderLine {
  const type = row.catalogKind === "fee" ? "hazmatFee" : row.catalogKind;
  const discountType = row.discountType === "value" ? "value" : row.discountType === "percentage" ? "percentage" : undefined;
  const discountValue =
    typeof row.discountValue === "number" && Number.isFinite(row.discountValue) ? row.discountValue : 0;
  const count = 1;
  const price = type === "discount" && discountType === "percentage" ? 0 : row.unitPrice;
  return {
    clientId: createLineClientId(),
    itemId: row.id,
    type,
    discountType,
    discountValue: type === "discount" ? discountValue : undefined,
    title: row.title,
    titleFR: row.titleFr ?? "",
    description: "",
    descriptionFR: "",
    code: row.code ?? "",
    count,
    price,
    cost: row.cost ?? 0,
    subTotal: lineSubTotal(price, count),
    isTaxable: type === "discount" ? false : row.isTaxable,
    commissionable: true,
    displayDescOnOrder: true,
    displayHoursOnOrder: true,
    status: true,
    category: row.source.category,
    tags: [],
    source: {
      itemId: row.id,
      type,
      title: row.title,
      titleFR: row.titleFr ?? "",
      code: row.code,
      price,
      cost: row.cost ?? 0,
      count,
      subTotal: lineSubTotal(price, count),
      isTaxable: type === "discount" ? false : row.isTaxable,
      commissionable: true,
      displayDescOnOrder: true,
      displayHoursOnOrder: true,
      status: true,
      category: row.source.category,
      salesCode: row.source.salesCode,
      supplier: row.source.supplier,
      pricing: row.source.pricing,
      tags: [],
      qboId: row.source.qboId,
      qboItemRefId: row.source.qboItemRefId,
      discountType,
      discountValue: type === "discount" ? discountValue : undefined,
      discountOn: row.discountOn,
    },
  };
}

function mapBuilderLineToPayload(line: CannedServiceBuilderLine): CatalogServiceItemPayload {
  const discountType = line.discountType;
  const discountValue = line.discountValue ?? 0;
  const price = line.type === "discount" ? (discountType === "value" ? discountValue : 0) : line.price;
  return {
    ...line.source,
    itemId: line.itemId ?? line.source.itemId,
    type: line.type,
    title: line.title,
    titleFR: line.titleFR,
    description: line.description,
    descriptionFR: line.descriptionFR,
    code: line.code,
    count: line.count,
    price,
    cost: line.cost,
    subTotal: lineSubTotal(price, line.count),
    isTaxable: line.type === "discount" ? false : line.isTaxable,
    commissionable: line.commissionable,
    displayDescOnOrder: line.displayDescOnOrder,
    displayHoursOnOrder: line.displayHoursOnOrder,
    status: line.status,
    category: line.category ?? line.source.category,
    tags: line.tags,
    discountType,
    discountValue: line.type === "discount" ? discountValue : line.source.discountValue,
  };
}

function buildServiceTotal(lines: CannedServiceBuilderLine[]): CatalogServiceTotal {
  return lines.reduce<CatalogServiceTotal>(
    (acc, line) => {
      const subTotal = lineSubTotal(line.price, line.count);
      if (line.type === "discount") {
        const serviceDiscount =
          line.discountType === "value" ? Math.max(0, line.discountValue ?? line.price) : 0;
        acc.serviceLevelDiscount = (acc.serviceLevelDiscount ?? 0) + serviceDiscount;
        acc.total = (acc.total ?? 0) - serviceDiscount;
        return acc;
      }
      if (line.type === "part") acc.part = (acc.part ?? 0) + subTotal;
      else if (line.type === "labor") acc.labor = (acc.labor ?? 0) + subTotal;
      else if (line.type === "hazmatFee") acc.hazmatFee = (acc.hazmatFee ?? 0) + subTotal;
      else if (line.type === "tire") acc.tire = (acc.tire ?? 0) + subTotal;
      else if (line.type === "sublet") acc.sublet = (acc.sublet ?? 0) + subTotal;
      else acc.other = (acc.other ?? 0) + subTotal;
      acc.cost = (acc.cost ?? 0) + line.cost * line.count;
      acc.total = (acc.total ?? 0) + subTotal;
      return acc;
    },
    { part: 0, labor: 0, tire: 0, other: 0, hazmatFee: 0, sublet: 0, cost: 0, total: 0 }
  );
}

export function mapBuilderValuesToCreatePayload(values: CannedServiceBuilderValues): CreateCatalogServicePayload {
  return {
    _id: null,
    title: values.title.trim(),
    titleFR: values.titleFR.trim() || null,
    status: values.status,
    category: values.category,
    items: values.lines.map((line) => mapBuilderLineToPayload(line)),
    itemCount: values.lines.length,
    notes: values.notes.trim() || null,
    tags: values.tags,
    serviceTotal: buildServiceTotal(values.lines),
    selectAllItems: true,
    qtqAddOn: false,
    qtqDefault: false,
    inspection: values.inspection ?? null,
  };
}

export function mapBuilderValuesToUpdatePayload(values: CannedServiceBuilderValues): UpdateCatalogServicePayload {
  return {
    ...mapBuilderValuesToCreatePayload(values),
    _id: values.id ?? "",
  };
}
