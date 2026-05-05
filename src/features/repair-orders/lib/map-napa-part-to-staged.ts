import type { NapaRoPart } from "./mock-types";

import { createConcernStagedItemId } from "./create-staged-item-id";
import type { ConcernStagedCatalogItem } from "./repair-order-concern-draft";

/**
 * Projects a NAPA rail part (`NapaRoPart`) into a `ConcernStagedCatalogItem`
 * nested under the given service. Mirrors the PartsTech `mapPartsTechPendingToStaged`
 * so both suppliers share the same dedupe columns (`itemSourceId`, `poNumber`,
 * `orderItemId`, `storeId`) that AutoLeap's estimate save uses downstream.
 */
export function mapNapaRoPartToStaged(
  part: NapaRoPart,
  parentServiceId: string
): ConcernStagedCatalogItem {
  const partLabel = part.lineAbbreviation
    ? `${part.lineAbbreviation} ${part.partNumber}`
    : part.partNumber;
  const subtitle = [partLabel, part.storeName].filter(Boolean).join(" • ");

  return {
    clientLineId: createConcernStagedItemId(),
    catalogKind: "part",
    parentServiceId,
    itemSourceId: part.supplierPartId,
    poNumber: part.poNumber ?? undefined,
    supplierName: part.storeName ?? "NAPA",
    storeId: part.storeId ?? undefined,
    orderItemId: part.orderItemId ?? undefined,
    catalogId: part.supplierPartId || part.orderItemId || `napa:${part.key}`,
    title: part.title,
    subtitle: subtitle.length > 0 ? subtitle : undefined,
    lineItemType: "part",
    quantity: part.quantity,
    unitPrice: part.unitPrice ?? 0,
    isTaxable: true,
    saveStatus: "pending",
  };
}
