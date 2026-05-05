import type { CreateCatalogBundlePayload } from "@/features/catalog/lib/catalog-api-types";

import type { BundleCreateFormValues, BundleSubItemRow } from "./bundle-create-schema";

// ── Helpers ───────────────────────────────────────────

/** Distribute flatRate proportionally across sub-items by their netSubtotal. */
function distributeFlatRate(subItems: BundleSubItemRow[], flatRate: number): number[] {
  const totals = subItems.map((si) => si.price * si.count);
  const grandTotal = totals.reduce((a, b) => a + b, 0);
  return totals.map((t) => (grandTotal === 0 ? 0 : parseFloat(((t / grandTotal) * flatRate).toFixed(2))));
}

// ── Mapper ────────────────────────────────────────────

/**
 * Maps BundleCreateFormValues to the POST/PUT body expected by /api/v1/items
 * for type="bundle" (flat-rate).
 */
export function mapBundleCreateFormToPayload(
  values: BundleCreateFormValues
): CreateCatalogBundlePayload {
  const flatRateAmounts = distributeFlatRate(values.subItems, values.flatRate);

  const subItems = values.subItems.map((si, idx) => ({
    itemId: si.itemId,
    type: si.type,
    title: si.title,
    code: si.code,
    description: si.description,
    externalId: si.externalId,
    isTaxable: si.isTaxable,
    stocked: si.stocked,
    cost: si.cost,
    price: si.price,
    count: si.count,
    totalCost: parseFloat((si.cost * si.count).toFixed(2)),
    netSubtotal: parseFloat((si.price * si.count).toFixed(2)),
    flatRateAmount: flatRateAmounts[idx] ?? 0,
    commissionable: si.commissionable,
    costEstimatedHours: si.costEstimatedHours,
    displayHoursOnOrder: si.displayHoursOnOrder,
    displayDescOnOrder: si.displayDescOnOrder,
    isPassThroughTax: si.isPassThroughTax,
    qboItemRefId: si.qboItemRefId,
    locationQboItemRefId: {},
    category: si.category,
    salesCode: (si.salesCode ?? {}) as Record<string, unknown>,
    tags: si.tags,
  }));

  const totalCost = parseFloat(subItems.reduce((a, si) => a + si.totalCost, 0).toFixed(2));
  const totalAmount = parseFloat(subItems.reduce((a, si) => a + si.netSubtotal, 0).toFixed(2));

  const byType = { part: 0, labor: 0, tire: 0, other: 0 };
  for (const si of subItems) {
    const t = si.type;
    if (t === "part") byType.part += si.netSubtotal;
    else if (t === "labor") byType.labor += si.netSubtotal;
    else if (t === "tire") byType.tire += si.netSubtotal;
    else byType.other += si.netSubtotal;
  }

  return {
    type: "bundle",
    title: values.title.trim(),
    titleFR: values.titleFR.trim(),
    description: values.description.trim(),
    descriptionFR: values.descriptionFR.trim(),
    externalId: values.externalId.trim(),
    status: values.status,
    flatRate: String(values.flatRate),
    count: 1,
    displayHoursOnOrder: values.displayHoursOnOrder,
    displayDescOnOrder: values.displayDescOnOrder,
    cost: totalCost,
    price: totalAmount,
    qboId: totalCost,
    subItems,
    itemTotal: {
      part: parseFloat(byType.part.toFixed(2)),
      labor: parseFloat(byType.labor.toFixed(2)),
      tire: parseFloat(byType.tire.toFixed(2)),
      other: parseFloat(byType.other.toFixed(2)),
      totalItemCount: subItems.length,
      partLookUp: 0,
      totalCost,
      totalAmount,
    },
  };
}
