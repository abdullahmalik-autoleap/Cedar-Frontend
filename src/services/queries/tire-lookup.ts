export const tireLookupKeys = {
  all: ["tireLookup"] as const,
  sizes: (params?: Record<string, unknown>) => [...tireLookupKeys.all, "sizes", params] as const,
  search: (params?: Record<string, unknown>) => [...tireLookupKeys.all, "search", params] as const,
  vehicle: (params?: Record<string, unknown>) => [...tireLookupKeys.all, "vehicle", params] as const,
  inventory: (params?: Record<string, unknown>) => [...tireLookupKeys.all, "inventory", params] as const,
};
