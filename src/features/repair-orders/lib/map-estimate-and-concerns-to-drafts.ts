import type {
  CustomerConcern,
  EstimateOrderListRecord,
  RepairOrderEstimateService,
  RepairOrderEstimateServiceItem,
} from "./mock-types";
import { CONCERN_TYPE, coerceConcernType } from "@/shared/lib/concern-types";

import { createConcernStagedItemId } from "./create-staged-item-id";
import { createConcernDraftId, type ConcernStagedCatalogItem, type RepairOrderConcernDraft } from "./repair-order-concern-draft";

const UNASSIGNED_CATEGORY = "General";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asFiniteNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function normalizeLineTypeToCatalogKind(
  value: unknown
): ConcernStagedCatalogItem["catalogKind"] {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw === "service" || raw === "cannedservice" || raw === "canned_service") return "service";
  if (raw === "partlookup" || raw === "part_lookup") return "partLookup";
  if (raw === "part") return "part";
  if (raw === "labor") return "labor";
  if (raw === "tire") return "tire";
  if (raw === "inspection") return "inspection";
  return "other";
}

function normalizeDiscountType(value: unknown): "percentage" | "value" | undefined {
  if (value === "percentage" || value === "value") return value;
  if (typeof value !== "string") return undefined;
  const raw = value.trim().toLowerCase();
  if (raw === "percentage" || raw === "percent") return "percentage";
  if (raw === "value" || raw === "fixed") return "value";
  return undefined;
}

function resolveServiceId(service: RepairOrderEstimateService): string | undefined {
  const fromId = asOptionalString(service._id);
  if (fromId) return fromId;
  return asOptionalString(service.serviceId);
}

function mapEstimateServiceItemToStaged(
  item: RepairOrderEstimateServiceItem,
  parentServiceId: string
): ConcernStagedCatalogItem {
  const type = normalizeLineTypeToCatalogKind(item.type ?? item.lineItemType);
  const itemId = asOptionalString(item.itemId);
  const serviceId = asOptionalString(item.serviceId);

  return {
    clientLineId: asOptionalString(item._id) ?? createConcernStagedItemId(),
    serverLineId: asOptionalString(item._id),
    catalogKind: type,
    parentServiceId,
    catalogId: itemId ?? serviceId ?? createConcernStagedItemId(),
    partTerminologyID: asOptionalString(item.partTerminologyID ?? item.partTerminologyId),
    title: asOptionalString(item.title) ?? "—",
    titleFr: asOptionalString(item.titleFR),
    lineItemType: asOptionalString(item.lineItemType ?? item.type),
    quantity: asFiniteNumber(item.quantity ?? item.count, 1),
    unitPrice: asFiniteNumber(item.price ?? item.cost, 0),
    isTaxable: typeof item.isTaxable === "boolean" ? item.isTaxable : true,
    discountType: normalizeDiscountType(item.discountType ?? item.discount?.type),
    discountValue: asFiniteNumber(item.discountValue ?? item.discount?.value, 0),
    itemSourceId: asOptionalString(item.itemSourceId),
    poNumber: asOptionalString(item.poNumber),
    supplierName: asOptionalString(item.supplierName),
    imgUrl: asOptionalString(item.imgUrl ?? item.imageUrl),
    lineCartId: asOptionalString(item.lineCartId ?? item.lineCardId),
    storeId: asOptionalString(item.storeId),
    orderItemId: asOptionalString(item.orderItemId),
    saveStatus: "synced",
  };
}

function mapEstimateServiceToStagedRows(service: RepairOrderEstimateService): ConcernStagedCatalogItem[] {
  const parentServiceId = resolveServiceId(service) ?? createConcernStagedItemId();
  const parent: ConcernStagedCatalogItem = {
    clientLineId: parentServiceId,
    serverLineId: asOptionalString(service._id),
    catalogKind: "service",
    catalogId: asOptionalString(service.serviceId) ?? parentServiceId,
    title: asOptionalString(service.title) ?? "Untitled service",
    titleFr: asOptionalString(service.titleFR),
    serviceTotal: isRecord(service.serviceTotal)
      ? (service.serviceTotal as ConcernStagedCatalogItem["serviceTotal"])
      : undefined,
    isChecked: typeof service.isChecked === "boolean" ? service.isChecked : true,
    saveStatus: "synced",
  };

  const childRows = Array.isArray(service.items)
    ? service.items.map((item) => mapEstimateServiceItemToStaged(item, parentServiceId))
    : [];

  return [parent, ...childRows];
}

function resolveConcernServiceLinkId(link: unknown): string | undefined {
  if (typeof link === "string") return link;
  if (!isRecord(link)) return undefined;
  const serviceId = asOptionalString(link.serviceId);
  if (serviceId) return serviceId;
  const nestedService = link.service;
  if (!isRecord(nestedService)) return undefined;
  return asOptionalString(nestedService._id ?? nestedService.serviceId);
}

export function mapEstimateAndConcernsToDrafts(
  estimate: EstimateOrderListRecord,
  concerns: CustomerConcern[],
  options?: {
    /**
     * When false, services on the estimate that are not linked to any concern are
     * silently dropped. Defaults to true (legacy behaviour for loading existing ROs).
     * Pass false during PartsTech return re-hydration to avoid surfacing orphaned
     * server-side placeholder services as "Untitled" rows.
     */
    includeUnlinkedServices?: boolean;
  }
): RepairOrderConcernDraft[] {
  const estimateServices = Array.isArray(estimate.services)
    ? (estimate.services as RepairOrderEstimateService[])
    : [];
  const byServiceId = new Map<string, RepairOrderEstimateService>();
  for (const service of estimateServices) {
    const id = resolveServiceId(service);
    if (id) byServiceId.set(id, service);
  }

  const usedServiceIds = new Set<string>();
  const drafts: RepairOrderConcernDraft[] = concerns.map((concern) => {
    const linkedServiceIds = new Set<string>();
    for (const rawLink of concern.services ?? []) {
      const serviceId = resolveConcernServiceLinkId(rawLink);
      if (serviceId) linkedServiceIds.add(serviceId);
    }

    const stagedCatalogItems: ConcernStagedCatalogItem[] = [];
    linkedServiceIds.forEach((serviceId) => {
      const service = byServiceId.get(serviceId);
      if (!service) return;
      usedServiceIds.add(serviceId);
      stagedCatalogItems.push(...mapEstimateServiceToStagedRows(service));
    });

    return {
      id: createConcernDraftId(),
      concernType: coerceConcernType(concern.concernType),
      category: concern.category ?? "",
      notes: concern.notes,
      serverConcernId: concern._id,
      stagedCatalogDirty: false,
      stagedCatalogItems,
    };
  });

  const includeUnlinked = options?.includeUnlinkedServices !== false;
  const unlinkedServices = includeUnlinked
    ? estimateServices.filter((service) => {
        const serviceId = resolveServiceId(service);
        return !(serviceId && usedServiceIds.has(serviceId));
      })
    : [];
  const unlinkedRows = unlinkedServices.flatMap((service) => mapEstimateServiceToStagedRows(service));

  if (unlinkedRows.length > 0) {
    const firstDraft = drafts[0];
    if (firstDraft) {
      firstDraft.stagedCatalogItems = [...(firstDraft.stagedCatalogItems ?? []), ...unlinkedRows];
    } else {
      const firstServiceTitle = asOptionalString(unlinkedServices[0]?.title);
      drafts.push({
        id: createConcernDraftId(),
        concernType: CONCERN_TYPE.WHILE_HERE,
        category: firstServiceTitle ?? UNASSIGNED_CATEGORY,
        notes: firstServiceTitle ?? "",
        stagedCatalogDirty: false,
        stagedCatalogItems: unlinkedRows,
      });
    }
  }

  return drafts;
}
