import { getConcernsByOrder, getEstimateById, putEstimateServices, putOrderConcern } from "./mock-api";
import type { RequestScope } from "./mock-types";
import type {
  CustomerConcern,
  CustomerConcernServiceLine,
  EstimateOrderListRecord,
  RepairOrderEstimateService,
  RepairOrderEstimateServiceItem,
} from "./mock-types";

import type { ConcernStagedCatalogItem } from "./repair-order-concern-draft";

export function buildConcernServiceLineFromStaged(
  staged: Pick<
    ConcernStagedCatalogItem,
    | "catalogKind"
    | "catalogId"
    | "title"
    | "titleFr"
    | "lineItemType"
    | "quantity"
    | "unitPrice"
    | "isTaxable"
    | "discountType"
    | "discountValue"
    | "serviceTotal"
    | "isChecked"
    | "partTerminologyID"
    | "serverLineId"
  >
): CustomerConcernServiceLine & Record<string, unknown> {
  const persistedId =
    typeof staged.serverLineId === "string" && staged.serverLineId.length > 0
      ? { _id: staged.serverLineId }
      : {};
  const title = staged.title;
  const lineType =
    staged.catalogKind === "partLookup"
      ? "part"
      : staged.lineItemType === "discount"
        ? "discount"
      : staged.catalogKind === "discount"
        ? "discount"
      : staged.catalogKind === "bundle"
        ? "bundle"
      : staged.catalogKind === "service"
        ? "service"
        : staged.catalogKind;
  const quantity = staged.quantity ?? 1;
  const unitPrice = staged.unitPrice ?? 0;
  const subTotal = quantity * unitPrice;
  const discountType = staged.discountType ?? "percentage";
  const discountValue = staged.discountValue ?? 0;

  if (staged.catalogKind === "service") {
    const resolvedServiceId = resolveServiceIdForPayload(staged);
    return {
      ...persistedId,
      ...(resolvedServiceId ? { serviceId: resolvedServiceId } : {}),
      title,
      ...(staged.titleFr != null ? { titleFR: staged.titleFr } : {}),
      serviceTotal: staged.serviceTotal,
      isChecked: staged.isChecked ?? true,
      type: lineType,
      quantity,
      price: unitPrice,
      subTotal,
    };
  }
  const resolvedItemId = resolveItemIdForPayload(staged);

  return {
    ...persistedId,
    ...(resolvedItemId ? { itemId: resolvedItemId } : {}),
    type: lineType,
    title,
    quantity,
    price: unitPrice,
    subTotal,
    lineItemType: staged.lineItemType ?? lineType,
    isTaxable: staged.isTaxable ?? true,
    discountType,
    discountValue,
    discount: {
      value: discountValue,
      cap: 0,
      type: discountType,
      name: discountType === "value" ? "Dollar" : "Percent",
    },
  };
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

export const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i;

function isMongoObjectId(value: string | undefined): value is string {
  return typeof value === "string" && OBJECT_ID_PATTERN.test(value);
}

/**
 * Only send `itemId` when the catalogId is a valid Mongo ObjectId.
 * External-supplier parts (PartsTech, NAPA, etc.) and part-lookup suggestions
 * use non-ObjectId catalogIds; sending those as `itemId` triggers a CastError
 * that rejects the entire estimate save. The backend resolves external parts
 * via `itemSourceId` / `partTerminologyID` instead.
 */
export function resolveItemIdForPayload(
  staged: Pick<ConcernStagedCatalogItem, "catalogKind" | "catalogId">
): string | undefined {
  return isMongoObjectId(staged.catalogId) ? staged.catalogId : undefined;
}

/**
 * Manual / blank services are created client-side with a UUID `catalogId`.
 * The backend stores `serviceId` as a Mongo ObjectId — sending the UUID
 * triggers a CastError and rejects the entire estimate save with a 400.
 * Omit `serviceId` for unresolved manual services and let the backend
 * create a fresh one.
 */
function resolveServiceIdForPayload(
  staged: Pick<ConcernStagedCatalogItem, "catalogId">
): string | undefined {
  return isMongoObjectId(staged.catalogId) ? staged.catalogId : undefined;
}

function asNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function buildEstimateItemFromStaged(staged: ConcernStagedCatalogItem): RepairOrderEstimateServiceItem {
  const type =
    staged.catalogKind === "partLookup"
      ? "part"
      : staged.lineItemType === "discount"
        ? "discount"
        : staged.catalogKind;
  const quantity = staged.quantity ?? 1;
  const unitPrice = staged.unitPrice ?? 0;
  const discountType = staged.discountType ?? "percentage";
  const discountValue = staged.discountValue ?? 0;

  const resolvedItemId = resolveItemIdForPayload(staged);

  return {
    ...(staged.serverLineId ? { _id: staged.serverLineId } : {}),
    ...(resolvedItemId ? { itemId: resolvedItemId } : {}),
    type,
    lineItemType: staged.lineItemType ?? type,
    title: staged.title,
    titleFR: staged.titleFr,
    quantity,
    count: quantity,
    price: unitPrice,
    cost: unitPrice,
    isTaxable: staged.isTaxable ?? true,
    discountType,
    discountValue,
    discount: {
      value: discountValue,
      cap: 0,
      type: discountType,
      name: discountType === "value" ? "Dollar" : "Percent",
    },
    partTerminologyID: staged.partTerminologyID,
    itemSourceId: staged.itemSourceId,
    poNumber: staged.poNumber,
    supplierName: staged.supplierName,
    imgUrl: staged.imgUrl,
    lineCartId: staged.lineCartId,
    storeId: staged.storeId,
    orderItemId: staged.orderItemId,
  };
}

function buildEstimateServiceFromStaged(
  serviceRow: ConcernStagedCatalogItem,
  childRows: ConcernStagedCatalogItem[],
  existingService?: RepairOrderEstimateService
): RepairOrderEstimateService {
  const serviceTotal =
    serviceRow.serviceTotal != null
      ? {
          ...serviceRow.serviceTotal,
          ...(typeof (serviceRow.serviceTotal as Record<string, unknown>).grand === "number"
            ? {}
            : {
                grand: asNumber(
                  (serviceRow.serviceTotal as Record<string, unknown>).total,
                  0
                ),
              }),
        }
      : undefined;

  const resolvedServiceId = resolveServiceIdForPayload(serviceRow);

  return {
    ...(existingService ?? {}),
    ...(serviceRow.serverLineId ? { _id: serviceRow.serverLineId } : {}),
    ...(resolvedServiceId ? { serviceId: resolvedServiceId } : {}),
    title: serviceRow.title,
    // Only set titleFR when the staged item carries a French title. When absent,
    // the spread of existingService already preserves the server's French title.
    // Never fall back to the literal "Untitled" — that string ends up persisted
    // and reloads as a phantom service entry.
    ...(serviceRow.titleFr != null ? { titleFR: serviceRow.titleFr } : {}),
    serviceTotal,
    isChecked: serviceRow.isChecked ?? true,
    items: childRows.map(buildEstimateItemFromStaged),
  };
}

function buildSyncTargetServices(input: {
  stagedItems: ConcernStagedCatalogItem[];
  includeVirtualServices?: boolean;
  existingServicesById: Map<string, RepairOrderEstimateService>;
}): Array<{
  clientLineId: string;
  payload: RepairOrderEstimateService;
}> {
  const serviceRows = input.stagedItems.filter(
    (item) =>
      item.catalogKind === "service" && (input.includeVirtualServices || !item.isVirtualService)
  );

  return serviceRows.map((serviceRow) => {
    const childRows = input.stagedItems.filter(
      (item) =>
        item.catalogKind !== "service" &&
        item.parentServiceId === serviceRow.clientLineId &&
        !item.isVirtualService
    );
    return {
      clientLineId: serviceRow.clientLineId,
      payload: buildEstimateServiceFromStaged(
        serviceRow,
        childRows,
        asOptionalString(serviceRow.serverLineId)
          ? input.existingServicesById.get(serviceRow.serverLineId as string)
          : undefined
      ),
    };
  });
}

function getConcernLinkedServiceIds(concern: CustomerConcern): Set<string> {
  const out = new Set<string>();
  for (const serviceLine of concern.services ?? []) {
    const serviceId = asOptionalString((serviceLine as Record<string, unknown>).serviceId);
    if (serviceId) out.add(serviceId);
  }
  return out;
}

function mergeEstimateServices(input: {
  estimate: EstimateOrderListRecord;
  concernLinkedServiceIds: Set<string>;
  /** All service IDs linked to any concern on this order — used to identify orphans. */
  allLinkedServiceIds: Set<string>;
  syncedServices: Array<{ clientLineId: string; payload: RepairOrderEstimateService }>;
}): RepairOrderEstimateService[] {
  const existing = Array.isArray(input.estimate.services)
    ? (input.estimate.services as RepairOrderEstimateService[])
    : [];

  const syncedServiceIds = new Set(
    input.syncedServices
      .map((entry) => asOptionalString(entry.payload._id))
      .filter((value): value is string => Boolean(value))
  );

  const retained = existing.filter((service) => {
    const serverId = asOptionalString(service._id);
    if (!serverId) return true;
    // Drop services that belong to this concern — they'll be re-added via syncedServices.
    if (input.concernLinkedServiceIds.has(serverId)) return false;
    // Drop services that are already in the synced payload.
    if (syncedServiceIds.has(serverId)) return false;
    // Only retain services that are linked to a DIFFERENT concern on this order.
    // Orphaned services (not linked to any concern) are dropped to prevent accumulation.
    return input.allLinkedServiceIds.has(serverId);
  });

  return [...retained, ...input.syncedServices.map((entry) => entry.payload)];
}

function resolveSyncedServiceIds(input: {
  estimateAfterSave: EstimateOrderListRecord;
  syncedServices: Array<{ clientLineId: string; payload: RepairOrderEstimateService }>;
}): Record<string, string> {
  const resolved: Record<string, string> = {};
  const services = Array.isArray(input.estimateAfterSave.services)
    ? (input.estimateAfterSave.services as RepairOrderEstimateService[])
    : [];

  for (const entry of input.syncedServices) {
    const explicitId = asOptionalString(entry.payload._id);
    if (explicitId) {
      resolved[entry.clientLineId] = explicitId;
      continue;
    }

    const expectedTitle = asOptionalString(entry.payload.title);
    const expectedCatalogId = asOptionalString(entry.payload.serviceId);
    const match = services.find((service) => {
      const titleMatches =
        expectedTitle != null &&
        asOptionalString(service.title) != null &&
        asOptionalString(service.title) === expectedTitle;
      const catalogMatches =
        expectedCatalogId != null &&
        asOptionalString(service.serviceId) != null &&
        asOptionalString(service.serviceId) === expectedCatalogId;
      return titleMatches || catalogMatches;
    });

    const matchId = asOptionalString(match?._id);
    if (matchId) {
      resolved[entry.clientLineId] = matchId;
    }
  }

  return resolved;
}

function buildConcernServiceLinks(input: {
  stagedItems: ConcernStagedCatalogItem[];
  resolvedServiceIdsByClientId: Record<string, string>;
  includeVirtualServices?: boolean;
}): CustomerConcernServiceLine[] {
  return input.stagedItems
    .filter(
      (item) =>
        item.catalogKind === "service" && (input.includeVirtualServices || !item.isVirtualService)
    )
    .map((item) => {
      const fallbackCatalogId = isMongoObjectId(item.catalogId) ? item.catalogId : undefined;
      const resolvedServiceId =
        input.resolvedServiceIdsByClientId[item.clientLineId] ??
        asOptionalString(item.serverLineId) ??
        fallbackCatalogId;
      return {
        serviceId: resolvedServiceId,
        title: item.title,
      } satisfies CustomerConcernServiceLine;
    })
    .filter((line) => asOptionalString(line.serviceId) != null);
}

export interface SyncStagedCatalogResult {
  resolvedServiceIdsByClientId: Record<string, string>;
}

export async function syncStagedCatalogToConcern(input: {
  estimateId: string;
  serverConcernId: string;
  stagedItems: ConcernStagedCatalogItem[];
  scope: RequestScope;
  /** When true, virtual service wrappers are also synced. Needed for PartsTech which requires a server-assigned service _id. */
  includeVirtualServices?: boolean;
}): Promise<SyncStagedCatalogResult> {
  const rows = await getConcernsByOrder(input.estimateId, input.scope);
  const found: CustomerConcern | undefined = rows.find((c) => c._id === input.serverConcernId);
  if (!found) {
    throw new Error("Concern not found on order.");
  }

  const estimateBeforeSave = await getEstimateById(
    input.estimateId,
    input.scope.companyId ?? undefined,
    input.scope.shopId ?? undefined
  );
  const existingServicesById = new Map<string, RepairOrderEstimateService>(
    (Array.isArray(estimateBeforeSave.services)
      ? (estimateBeforeSave.services as RepairOrderEstimateService[])
      : []
    )
      .map((service) => [asOptionalString(service._id), service] as const)
      .filter((entry): entry is [string, RepairOrderEstimateService] => entry[0] != null)
  );
  const syncTargets = buildSyncTargetServices({
    stagedItems: input.stagedItems,
    includeVirtualServices: input.includeVirtualServices,
    existingServicesById,
  });

  // Union of service IDs linked to ANY concern on this order.
  // Used to distinguish services that belong to another concern (retain) from
  // truly orphaned services created by past failed/incomplete saves (drop).
  const allLinkedServiceIds = new Set<string>();
  for (const concern of rows) {
    for (const id of getConcernLinkedServiceIds(concern)) {
      allLinkedServiceIds.add(id);
    }
  }

  const mergedEstimateServices = mergeEstimateServices({
    estimate: estimateBeforeSave,
    concernLinkedServiceIds: getConcernLinkedServiceIds(found),
    allLinkedServiceIds,
    syncedServices: syncTargets,
  });
  const estimatePayload: Record<string, unknown> = {
    ...(estimateBeforeSave as Record<string, unknown>),
    services: mergedEstimateServices,
  };
  const estimateAfterSave = await putEstimateServices(
    input.estimateId,
    estimatePayload,
    input.scope.companyId ?? undefined,
    input.scope.shopId ?? undefined
  );
  const resolvedServiceIdsByClientId = resolveSyncedServiceIds({
    estimateAfterSave: estimateAfterSave as EstimateOrderListRecord,
    syncedServices: syncTargets,
  });
  const services = buildConcernServiceLinks({
    stagedItems: input.stagedItems,
    resolvedServiceIdsByClientId,
    includeVirtualServices: input.includeVirtualServices,
  });
  const existingConcernNumber =
    typeof (found as unknown as { concernNumber?: unknown }).concernNumber === "number"
      ? (found as unknown as { concernNumber?: number }).concernNumber
      : undefined;
  const payload: Record<string, unknown> = {
    ...found,
    services,
    isUpdated: true,
    concernNumber: existingConcernNumber ?? found.index + 1,
    defaultNotes: found.notes,
  };
  await putOrderConcern(payload, input.scope);
  return { resolvedServiceIdsByClientId };
}
