/**
 * Mock query key factories — replacements for the deleted
 * @/services/queries/ modules.
 */

export const repairOrderKeys = {
  all: ["repair-orders"] as const,
  lists: () => [...repairOrderKeys.all, "list"] as const,
  list: (...args: unknown[]) => [...repairOrderKeys.lists(), ...args] as const,
  details: () => [...repairOrderKeys.all, "detail"] as const,
  detail: (...args: unknown[]) => [...repairOrderKeys.details(), ...args] as const,
  financials: (...args: unknown[]) => [...repairOrderKeys.all, "financials", ...args] as const,
  payments: (...args: unknown[]) => [...repairOrderKeys.all, "payments", ...args] as const,
  creditMemos: (...args: unknown[]) => [...repairOrderKeys.all, "creditMemos", ...args] as const,
  vehicleDeferredServicesByVehicle: (...args: unknown[]) =>
    [...repairOrderKeys.all, "vehicleDeferredServices", ...args] as const,
  rankedCatalogConcernsByShop: (...args: unknown[]) =>
    [...repairOrderKeys.all, "rankedCatalogConcerns", ...args] as const,
  concernLinkedItemsById: (...args: unknown[]) =>
    [...repairOrderKeys.all, "concernLinkedItems", ...args] as const,
};

export const workboardKeys = {
  all: ["workboard"] as const,
  structure: (...args: unknown[]) => [...workboardKeys.all, "structure", ...args] as const,
};

export const catalogKeys = {
  all: ["catalog"] as const,
  servicesList: (...args: unknown[]) => [...catalogKeys.all, "services", ...args] as const,
  serviceDetail: (...args: unknown[]) => [...catalogKeys.all, "serviceDetail", ...args] as const,
  itemsList: (...args: unknown[]) => [...catalogKeys.all, "items", ...args] as const,
};

export const customerKeys = {
  all: ["customers"] as const,
  list: (...args: unknown[]) => [...customerKeys.all, "list", ...args] as const,
  vehicles: (...args: unknown[]) => [...customerKeys.all, "vehicles", ...args] as const,
};

export const tireLookupKeys = {
  all: ["tire-lookup"] as const,
  sizes: () => [...tireLookupKeys.all, "sizes"] as const,
  sizesQuery: (...args: unknown[]) => [...tireLookupKeys.sizes(), ...args] as const,
  search: () => [...tireLookupKeys.all, "search"] as const,
  searchQuery: (...args: unknown[]) => [...tireLookupKeys.search(), ...args] as const,
  tireHubInventory: () => [...tireLookupKeys.all, "tireHub"] as const,
  tireHubInventoryQuery: (...args: unknown[]) => [...tireLookupKeys.tireHubInventory(), ...args] as const,
  tireConnectInventory: () => [...tireLookupKeys.all, "tireConnect"] as const,
  tireConnectInventoryQuery: (...args: unknown[]) =>
    [...tireLookupKeys.tireConnectInventory(), ...args] as const,
  tireConnectDetailQuery: (...args: unknown[]) =>
    [...tireLookupKeys.all, "tireConnectDetail", ...args] as const,
  tireConnectConnectionQuery: (...args: unknown[]) =>
    [...tireLookupKeys.all, "tireConnectConnection", ...args] as const,
  addOnServicesQuery: (...args: unknown[]) =>
    [...tireLookupKeys.all, "addOnServices", ...args] as const,
};
