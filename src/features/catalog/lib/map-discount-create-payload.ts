import type { DiscountCreateFormValues } from "@/features/catalog/lib/discount-create-schema";
import type { CreateCatalogDiscountPayload, UpdateCatalogDiscountPayload } from "@/features/catalog/lib/catalog-api-types";

/** Default schedule window for new discounts (legacy expects `YYYY-MM-DD HH:mm`). */
export function defaultDiscountScheduleRange(): { startDate: string; endDate: string } {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 14);
  end.setHours(23, 59, 0, 0);

  const fmt = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const h = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${day} ${h}:${min}`;
  };

  return { startDate: fmt(start), endDate: fmt(end) };
}

/** Convert an HTML date input value (`YYYY-MM-DD`) to the legacy API format. */
function formatDateForPayload(dateStr: string, isEnd: boolean): string {
  if (!dateStr) return "";
  return `${dateStr} ${isEnd ? "23:59" : "00:00"}`;
}

export function mapDiscountEditFormToPayload(
  values: DiscountCreateFormValues,
  itemId: string
): UpdateCatalogDiscountPayload {
  const base = mapDiscountCreateFormToPayload(values);
  return {
    ...base,
    _id: itemId,
    // Edit PUT sends null dates when no dates are set (HAR: discount-1.har)
    startDate: values.startDate ? formatDateForPayload(values.startDate, false) : null,
    endDate: values.endDate ? formatDateForPayload(values.endDate, true) : null,
  };
}

export function mapDiscountCreateFormToPayload(values: DiscountCreateFormValues): CreateCatalogDiscountPayload {
  const description = values.description?.trim();
  const descriptionFR = values.descriptionFR?.trim();
  const internalNotes = values.internalNotes?.trim();
  const discountCap = values.discountType === "percentage" ? "100" : "";
  const defaults = defaultDiscountScheduleRange();
  const startDate = values.startDate ? formatDateForPayload(values.startDate, false) : defaults.startDate;
  const endDate = values.endDate ? formatDateForPayload(values.endDate, true) : defaults.endDate;

  return {
    title: values.title.trim(),
    titleFR: values.titleFR?.trim() ?? "",
    type: "discount",
    discountCap,
    isTaxable: values.isTaxable,
    discountType: values.discountType,
    discountValue: values.discountValue,
    displayDescOnOrder: values.displayDescOnOrder,
    displayHoursOnOrder: values.displayDescOnOrder, // mirrors displayDescOnOrder per legacy API
    qboItemRefId: values.qboItemRefId ?? "",
    locationQboItemRefId: {},
    status: values.active,
    ...(description && description.length > 0 ? { description } : {}),
    descriptionFR: descriptionFR ?? "",
    internalNotes: internalNotes ?? "",
    qboId: "",
    count: 1,
    discountOn: values.discountOn,
    category: { name: "" },
    startDate,
    endDate,
    tags: values.tags.map((tag) => ({ categoryId: tag.id, name: tag.name, tagType: "itemTag" as const })),
  };
}
