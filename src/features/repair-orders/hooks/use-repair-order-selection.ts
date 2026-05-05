"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { buildApiScope } from "@/shared/lib/api-scope";
import { getCustomers, getCustomerVehicles } from "../lib/mock-api";
import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";
import { customerKeys } from "../lib/mock-query-keys";

interface UseRepairOrderSelectionArgs {
  selectedCompanyId: string | null;
  selectedShopId: string | null;
  locationLoading: boolean;
  initialCustomer?: Customer | null;
  initialVehicle?: CustomerVehicleDetail | null;
}

export const useRepairOrderSelection = ({
  selectedCompanyId,
  selectedShopId,
  locationLoading,
  initialCustomer = null,
  initialVehicle = null,
}: UseRepairOrderSelectionArgs) => {
  const [customerSearch, setCustomerSearch] = useState(() => initialCustomer?.fullName ?? "");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(initialCustomer);
  const [selectedVehicle, setSelectedVehicle] = useState<CustomerVehicleDetail | null>(initialVehicle);

  const debouncedSearch = useDebouncedValue(customerSearch, 320);
  const searchReady = debouncedSearch.trim().length >= 2;
  const ready = !locationLoading && selectedShopId != null;
  const scope = buildApiScope(selectedCompanyId, selectedShopId);

  const customersQuery = useQuery({
    queryKey: customerKeys.list(
      { search: debouncedSearch.trim(), limit: 20, skip: 0, activeStatus: true },
      selectedCompanyId,
      selectedShopId
    ),
    queryFn: () =>
      getCustomers(
        { search: debouncedSearch.trim(), limit: 20, skip: 0, activeStatus: true },
        selectedCompanyId,
        selectedShopId
      ),
    enabled: searchReady && ready && Boolean(selectedShopId),
  });

  const vehiclesQuery = useQuery({
    queryKey: customerKeys.vehicles(
      selectedCustomer?._id ?? "_",
      { limit: 80, skip: 0 },
      selectedCompanyId,
      selectedShopId
    ),
    queryFn: () =>
      getCustomerVehicles(
        selectedCustomer?._id ?? "",
        { limit: 80, skip: 0 },
        selectedCompanyId,
        selectedShopId
      ),
    enabled: Boolean(selectedCustomer?._id) && ready,
  });

  const vehicles = vehiclesQuery.data?.vehicles ?? [];

  return {
    customerSearch,
    setCustomerSearch,
    selectedCustomer,
    setSelectedCustomer,
    selectedVehicle,
    setSelectedVehicle,
    vehicles,
    searchReady,
    ready,
    scope,
    customersQuery,
    vehiclesQuery,
  };
};
