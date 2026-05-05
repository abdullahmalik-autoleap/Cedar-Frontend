export const repairOrderKeys = {
  all: ["repairOrders"] as const,
  lists: () => [...repairOrderKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) => [...repairOrderKeys.lists(), filters] as const,
  details: () => [...repairOrderKeys.all, "detail"] as const,
  detail: (id: string) => [...repairOrderKeys.details(), id] as const,
  estimate: (id: string) => [...repairOrderKeys.all, "estimate", id] as const,
  concerns: (orderId: string) => [...repairOrderKeys.all, "concerns", orderId] as const,
  financials: (orderId: string) => [...repairOrderKeys.all, "financials", orderId] as const,
  deferred: (vehicleId: string) => [...repairOrderKeys.all, "deferred", vehicleId] as const,
  linkedItems: (concernId: string) => [...repairOrderKeys.all, "linkedItems", concernId] as const,
};
