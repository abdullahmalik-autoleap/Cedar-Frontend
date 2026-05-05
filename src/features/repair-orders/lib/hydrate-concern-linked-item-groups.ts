import type { ConcernLinkedItem } from "./mock-types";
import type { ServerAutoleapScope } from "./mock-types";
import { createSupabaseAdminClient } from "./mock-api";

import type { ConcernSuggestionGroups } from "./concern-catalog-suggestion-types";
import { fetchCatalogServicesByIds } from "./fetch-catalog-services-by-ids";
import { fetchCatalogItemViaInitData } from "./fetch-catalog-init-item";
import { mapCatalogItemToConcernSuggestion } from "./map-catalog-item-to-concern-suggestion";
import { mapCatalogServiceToSuggestion } from "./map-catalog-service-to-suggestion";

function emptyGroups(): ConcernSuggestionGroups {
  return {
    services: [],
    partLookups: [],
    parts: [],
    tires: [],
    labor: [],
    inspections: [],
    discounts: [],
    bundles: [],
    others: [],
  };
}

async function loadItemsByIds(
  ids: string[],
  apiType: "part" | "labor" | "tire" | "discount" | "bundle" | "hazmatFee" | "tireStorageTemplate",
  scope: ServerAutoleapScope,
): Promise<Map<string, Awaited<ReturnType<typeof fetchCatalogItemViaInitData>>>> {
  const unique = [...new Set(ids.map((id) => id.trim()).filter((id) => id.length > 0))];
  const map = new Map<string, NonNullable<Awaited<ReturnType<typeof fetchCatalogItemViaInitData>>>>();
  await Promise.all(
    unique.map(async (id) => {
      const row = await fetchCatalogItemViaInitData(id, apiType, scope);
      if (row?._id) {
        map.set(id, row);
      }
    }),
  );
  return map;
}

/** Hydrates Supabase `concern_linked_items` rows into rail suggestion groups (catalog concern flow). */
export async function hydrateConcernLinkedSuggestionGroups(
  linkedItems: ConcernLinkedItem[],
  scope: ServerAutoleapScope,
  locale: string,
): Promise<ConcernSuggestionGroups> {
  const sorted = [...linkedItems].sort((a, b) => a.position - b.position);

  const serviceIds = sorted.filter((i) => i.itemType === "service").map((i) => i.itemId);
  const partIds = sorted.filter((i) => i.itemType === "part").map((i) => i.itemId);
  const laborIds = sorted.filter((i) => i.itemType === "labor").map((i) => i.itemId);
  const tireIds = sorted.filter((i) => i.itemType === "tire").map((i) => i.itemId);
  const discountIds = sorted.filter((i) => i.itemType === "discount").map((i) => i.itemId);
  const bundleIds = sorted.filter((i) => i.itemType === "bundle").map((i) => i.itemId);
  const hazmatFeeIds = sorted.filter((i) => i.itemType === "hazmatFee").map((i) => i.itemId);
  const tireStorageIds = sorted.filter((i) => i.itemType === "tireStorageTemplate").map((i) => i.itemId);
  const partLookupIds = sorted
    .filter((i) => i.itemType === "partLookup")
    .map((i) => parseInt(i.itemId, 10))
    .filter((n) => !isNaN(n));

  const [catalogServices, partMap, laborMap, tireMap, discountMap, bundleMap, hazmatFeeMap, tireStorageMap, partLookupRows] =
    await Promise.all([
      fetchCatalogServicesByIds(serviceIds, scope),
      loadItemsByIds(partIds, "part", scope),
      loadItemsByIds(laborIds, "labor", scope),
      loadItemsByIds(tireIds, "tire", scope),
      loadItemsByIds(discountIds, "discount", scope),
      loadItemsByIds(bundleIds, "bundle", scope),
      loadItemsByIds(hazmatFeeIds, "hazmatFee", scope),
      loadItemsByIds(tireStorageIds, "tireStorageTemplate", scope),
      partLookupIds.length > 0
        ? createSupabaseAdminClient()
            .from("part_lookup_terms")
            .select("part_terminology_id, name")
            .in("part_terminology_id", partLookupIds)
            .then(({ data }) => data ?? [])
        : Promise.resolve([]),
    ]);

  const lookupByTerminologyId = new Map(
    (partLookupRows as { part_terminology_id: number; name: string }[]).map((row) => [
      String(row.part_terminology_id),
      { name: row.name, partTerminologyID: String(row.part_terminology_id) },
    ]),
  );

  const serviceSuggestionById = new Map(
    catalogServices.map((svc) => [
      svc._id,
      mapCatalogServiceToSuggestion(svc, { locale, reason: "Linked to concern" }),
    ]),
  );

  const groups = emptyGroups();
  const reason = "Linked to concern";

  for (const link of sorted) {
    switch (link.itemType) {
      case "service": {
        const row = serviceSuggestionById.get(link.itemId);
        if (row) groups.services.push(row);
        break;
      }
      case "part": {
        const cat = partMap.get(link.itemId);
        if (cat) groups.parts.push(mapCatalogItemToConcernSuggestion(cat, "part", { locale, reason }));
        break;
      }
      case "labor": {
        const cat = laborMap.get(link.itemId);
        if (cat) groups.labor.push(mapCatalogItemToConcernSuggestion(cat, "labor", { locale, reason }));
        break;
      }
      case "tire": {
        const cat = tireMap.get(link.itemId);
        if (cat) groups.tires.push(mapCatalogItemToConcernSuggestion(cat, "tire", { locale, reason }));
        break;
      }
      case "discount": {
        const cat = discountMap.get(link.itemId);
        if (cat) groups.discounts.push(mapCatalogItemToConcernSuggestion(cat, "discount", { locale, reason }));
        break;
      }
      case "bundle": {
        const cat = bundleMap.get(link.itemId);
        if (cat) groups.bundles.push(mapCatalogItemToConcernSuggestion(cat, "bundle", { locale, reason }));
        break;
      }
      case "hazmatFee": {
        const cat = hazmatFeeMap.get(link.itemId);
        if (cat) groups.others.push(mapCatalogItemToConcernSuggestion(cat, "other", { locale, reason }));
        break;
      }
      case "tireStorageTemplate": {
        const cat = tireStorageMap.get(link.itemId);
        if (cat) groups.others.push(mapCatalogItemToConcernSuggestion(cat, "other", { locale, reason }));
        break;
      }
      case "partLookup": {
        const meta = lookupByTerminologyId.get(link.itemId);
        if (meta) {
          groups.partLookups.push({
            ref: `partLookup:${meta.partTerminologyID}`,
            kind: "partLookup",
            catalogId: meta.partTerminologyID,
            title: meta.name,
            subtitle: "Part Lookup",
            reason,
            confidence: 1,
            partTerminologyID: meta.partTerminologyID,
          });
        }
        break;
      }
      default:
        break;
    }
  }

  return groups;
}
