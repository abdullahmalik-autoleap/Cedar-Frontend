"use client";

import { useQuery } from "@tanstack/react-query";

import { getVehicleDeferredServices } from "../lib/mock-api";
import type { DeferredServiceRecord } from "../lib/mock-types";
import { repairOrderKeys } from "../lib/mock-query-keys";

interface UseVehicleDeferredServicesArgs {
  vehicleId: string | null;
  companyId: string | null;
  shopId: string | null;
  enabled?: boolean;
}

export function useVehicleDeferredServices({
  vehicleId,
  companyId,
  shopId,
  enabled = true,
}: UseVehicleDeferredServicesArgs) {
  return useQuery({
    queryKey: repairOrderKeys.vehicleDeferredServicesByVehicle(vehicleId, companyId, shopId),
    queryFn: async (): Promise<DeferredServiceRecord[]> => {
      if (vehicleId == null) return [];
      const response = await getVehicleDeferredServices(vehicleId, companyId, shopId);
      return (response.services ?? []).filter((service) => service.isAddedToRO !== true);
    },
    enabled: enabled && vehicleId != null,
    staleTime: 60_000,
  });
}
