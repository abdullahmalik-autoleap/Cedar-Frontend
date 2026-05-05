"use client";

import type { TireStorageLocationOption, TireStorageBinOption } from "../types";

const MOCK_LOCATIONS: TireStorageLocationOption[] = [
  { _id: "loc-1", title: "Main Warehouse", nameSort: "main warehouse", totalCapacity: 200, usedCapacity: 145 },
  { _id: "loc-2", title: "Bay 3 Storage", nameSort: "bay 3 storage", totalCapacity: 50, usedCapacity: 32 },
];

const MOCK_BINS: TireStorageBinOption[] = [
  { _id: "bin-1", title: "Rack A-1", nameSort: "rack a-1", locationId: "loc-1" },
  { _id: "bin-2", title: "Rack A-2", nameSort: "rack a-2", locationId: "loc-1" },
  { _id: "bin-3", title: "Rack B-1", nameSort: "rack b-1", locationId: "loc-1" },
];

export function useTireStorageLocations(_search: string = "") {
  return {
    data: MOCK_LOCATIONS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_LOCATIONS }),
  };
}

export function useTireStorageBins(_locationId: string | undefined) {
  return {
    data: MOCK_BINS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_BINS }),
  };
}
