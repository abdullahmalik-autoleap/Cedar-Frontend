export const workboardKeys = {
  all: ["workboard"] as const,
  structure: () => [...workboardKeys.all, "structure"] as const,
  columns: () => [...workboardKeys.all, "columns"] as const,
  orders: (columnId?: string) => [...workboardKeys.all, "orders", columnId] as const,
  tags: () => [...workboardKeys.all, "tags"] as const,
};
