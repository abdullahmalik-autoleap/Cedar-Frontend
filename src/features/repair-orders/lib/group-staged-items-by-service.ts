import type { ConcernStagedCatalogItem } from "./repair-order-concern-draft";

export interface ServiceItemGroup {
  service: ConcernStagedCatalogItem;
  children: ConcernStagedCatalogItem[];
}

export interface GroupedStagedItems {
  services: ServiceItemGroup[];
  unassigned: ConcernStagedCatalogItem[];
}

export function isServiceCatalogItem(item: ConcernStagedCatalogItem): boolean {
  return item.catalogKind === "service";
}

export function groupStagedItemsByService(
  stagedItems: ConcernStagedCatalogItem[]
): GroupedStagedItems {
  const services: ServiceItemGroup[] = [];
  const childrenByServiceId = new Map<string, ConcernStagedCatalogItem[]>();
  const knownServiceIds = new Set<string>();
  const unassigned: ConcernStagedCatalogItem[] = [];

  for (const item of stagedItems) {
    if (isServiceCatalogItem(item)) {
      knownServiceIds.add(item.clientLineId);
      services.push({ service: item, children: [] });
      continue;
    }

    if (item.parentServiceId) {
      const current = childrenByServiceId.get(item.parentServiceId) ?? [];
      current.push(item);
      childrenByServiceId.set(item.parentServiceId, current);
      continue;
    }

    unassigned.push(item);
  }

  for (const group of services) {
    group.children = childrenByServiceId.get(group.service.clientLineId) ?? [];
  }

  // Parent IDs can become stale after moves/deletes; keep those visible.
  for (const [parentServiceId, children] of childrenByServiceId.entries()) {
    if (!knownServiceIds.has(parentServiceId)) {
      unassigned.push(...children);
    }
  }

  return { services, unassigned };
}
