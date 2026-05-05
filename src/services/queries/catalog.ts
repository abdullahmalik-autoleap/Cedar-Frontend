export const catalogKeys = {
  all: ["catalog"] as const,
  lists: () => [...catalogKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) => [...catalogKeys.lists(), filters] as const,
  details: () => [...catalogKeys.all, "detail"] as const,
  detail: (id: string) => [...catalogKeys.details(), id] as const,
  services: () => [...catalogKeys.all, "services"] as const,
  items: () => [...catalogKeys.all, "items"] as const,
  inspections: () => [...catalogKeys.all, "inspections"] as const,
  warranties: () => [...catalogKeys.all, "warranties"] as const,
  suppliers: () => [...catalogKeys.all, "suppliers"] as const,
  tags: () => [...catalogKeys.all, "tags"] as const,
  codeMaster: () => [...catalogKeys.all, "codeMaster"] as const,
};
