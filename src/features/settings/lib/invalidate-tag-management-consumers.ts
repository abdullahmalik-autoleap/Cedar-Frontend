import type { QueryClient } from "@tanstack/react-query";

const tagManagementKeys = { all: ["tag-management"] as const };
const catalogKeys = { tags: () => ["catalog", "tags"] as const };
const customerKeys = { all: ["customers"] as const };
const vehicleKeys = { all: ["vehicles"] as const };
const workboardKeys = { all: ["workboard"] as const };
const enhancedTagKeys = { all: ["enhanced-tags"] as const };
const calendarKeys = { all: ["calendar"] as const };
const repairOrderKeys = { all: ["repair-orders"] as const };
const reportKeys = { all: ["reports"] as const };

export function invalidateTagManagementConsumers(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: tagManagementKeys.all });
  void queryClient.invalidateQueries({ queryKey: catalogKeys.tags() });
  void queryClient.invalidateQueries({ queryKey: customerKeys.all });
  void queryClient.invalidateQueries({ queryKey: vehicleKeys.all });
  void queryClient.invalidateQueries({ queryKey: workboardKeys.all });
  void queryClient.invalidateQueries({ queryKey: enhancedTagKeys.all });
  void queryClient.invalidateQueries({ queryKey: calendarKeys.all });
  void queryClient.invalidateQueries({ queryKey: repairOrderKeys.all });
  void queryClient.invalidateQueries({ queryKey: reportKeys.all });
}
