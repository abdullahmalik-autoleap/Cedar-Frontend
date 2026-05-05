"use client";

import type { TireSizeCombinationResponse, VehicleTireSizesResponse } from "../types";

const MOCK_SIZE_COMBOS: TireSizeCombinationResponse = {
  widths: [175, 185, 195, 205, 215, 225, 235, 245, 255, 265],
  profiles: [40, 45, 50, 55, 60, 65, 70],
  sizes: [15, 16, 17, 18, 19, 20],
};

const MOCK_VEHICLE_SIZES: VehicleTireSizesResponse = {
  sizes: [
    { label: "215/55R17", tireSize: "17", tireWidth: "215", tireProfile: "55", value: "215/55R17" },
  ],
  brands: ["Michelin", "Bridgestone"],
  seasons: ["all-season", "summer"],
};

export function useTireSizeWidths() {
  return {
    data: MOCK_SIZE_COMBOS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
  };
}

export function useTireSizeProfiles(_width: number | undefined) {
  return {
    data: MOCK_SIZE_COMBOS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
  };
}

export function useTireSizeRims(
  _width: number | undefined,
  _profile: number | undefined
) {
  return {
    data: MOCK_SIZE_COMBOS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
  };
}

export function useVehicleTireSizes(_vehicleBaseId: string | undefined) {
  return {
    data: MOCK_VEHICLE_SIZES,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
  };
}
