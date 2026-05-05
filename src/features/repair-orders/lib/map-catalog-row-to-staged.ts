import { OBJECT_ID_PATTERN } from "./append-staged-catalog-line";
import { createConcernStagedItemId } from "./create-staged-item-id";
import type { ConcernStagedCatalogItem } from "./repair-order-concern-draft";
import type { ServiceAddCatalogRow } from "./service-add-line-types";

interface MapCatalogRowToStagedArgs {
  row: ServiceAddCatalogRow;
  parentServiceId: string;
}

function getDefaultQuantity(row: ServiceAddCatalogRow): number {
  if (row.catalogKind !== "part") return 1;
  if (typeof row.defaultQty !== "number" || !Number.isFinite(row.defaultQty)) return 1;
  const nextValue = Math.round(row.defaultQty);
  return nextValue >= 1 ? nextValue : 1;
}

function buildSubtitle(row: ServiceAddCatalogRow): string | undefined {
  const parts = [row.code, row.brand].filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0
  );
  if (parts.length === 0) return undefined;
  return parts.join(" • ");
}

export function mapCatalogRowToStaged({
  row,
  parentServiceId,
}: MapCatalogRowToStagedArgs): ConcernStagedCatalogItem {
  const isValidMongoId = OBJECT_ID_PATTERN.test(row.id);
  const isFeeRow = row.catalogKind === "fee";
  const isDiscountRow = row.catalogKind === "discount";
  const catalogKind: ConcernStagedCatalogItem["catalogKind"] =
    isFeeRow || isDiscountRow
      ? "other"
      : row.catalogKind === "part" && !isValidMongoId
        ? "partLookup"
        : row.catalogKind === "labor"
          ? "labor"
          : "part";
  const lineItemType = isFeeRow ? "hazmatFee" : isDiscountRow ? "discount" : row.lineItemType;
  const discountType = row.discountType === "value" ? "value" : "percentage";
  const discountValue =
    typeof row.discountValue === "number" && Number.isFinite(row.discountValue) ? row.discountValue : 0;
  const unitPrice = isDiscountRow && discountType === "percentage" ? 0 : row.unitPrice;

  return {
    clientLineId: createConcernStagedItemId(),
    parentServiceId,
    catalogKind,
    catalogId: row.id,
    title: row.title,
    titleFr: row.titleFr,
    code: row.code,
    brand: row.brand,
    categoryId: row.categoryId,
    cost: row.cost,
    onHandQty: row.onHandQty,
    subtitle: buildSubtitle(row),
    lineItemType,
    quantity: getDefaultQuantity(row),
    unitPrice,
    isTaxable: isDiscountRow ? false : row.isTaxable,
    discountType: isDiscountRow ? discountType : undefined,
    discountValue: isDiscountRow ? discountValue : undefined,
    saveStatus: "pending",
  };
}
