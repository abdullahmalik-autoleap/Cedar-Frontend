import type { LaborCreateFormValues } from "@/features/catalog/lib/labor-create-schema";
import type { CreateCatalogLaborPayload } from "@/features/catalog/lib/catalog-api-types";

interface MapLaborCreatePayloadInput {
  values: LaborCreateFormValues;
  shopId: string;
}

function optionalTrimmed(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function mapLaborCreateFormToPayload({
  values,
  shopId,
}: MapLaborCreatePayloadInput): CreateCatalogLaborPayload {
  const price = roundMoney(values.billRate * values.billableHours);
  const cost = roundMoney(values.costRate * values.costEstimatedHours);
  const qboItemRefId = optionalTrimmed(values.qboItemRefId);
  const titleFR = optionalTrimmed(values.titleFR);
  const code = optionalTrimmed(values.code);
  const description = optionalTrimmed(values.description);
  const descriptionFR = optionalTrimmed(values.descriptionFR);
  const notes = optionalTrimmed(values.notes);
  const internalNotes = optionalTrimmed(values.internalNotes);

  return {
    type: "labor",
    title: values.title.trim(),
    ...(titleFR ? { titleFR } : {}),
    ...(code ? { code } : {}),
    billRate: values.billRate,
    billableHours: String(values.billableHours),
    price,
    costEstimatedHours: values.costEstimatedHours,
    costRate: values.costRate,
    cost,
    ...(qboItemRefId ? { qboItemRefId, qboId: qboItemRefId } : {}),
    ...(qboItemRefId ? { locationQboItemRefId: { [shopId]: qboItemRefId } } : {}),
    status: values.status,
    isTaxable: values.isTaxable,
    displayHoursOnOrder: values.displayHoursOnOrder,
    displayDescOnOrder: values.displayDescOnOrder,
    commissionable: values.commissionable,
    ...(descriptionFR ? { descriptionFR } : {}),
    ...(notes ? { notes } : {}),
    ...(internalNotes ? { internalNotes } : {}),
    ...(description ? { description } : {}),
    ...(values.category ? { category: values.category } : {}),
    ...(values.tags.length > 0 ? { tags: values.tags } : {}),
    salesCode: {},
    isAutoAssign: false,
    shopDetails: [{ shopId, price }],
  };
}
