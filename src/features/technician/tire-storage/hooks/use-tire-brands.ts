"use client";

import type { TireBrandOption } from "../types";

const MOCK_BRANDS: TireBrandOption[] = [
  { _id: "brand-1", name: "Michelin" },
  { _id: "brand-2", name: "Bridgestone" },
  { _id: "brand-3", name: "Goodyear" },
  { _id: "brand-4", name: "Continental" },
  { _id: "brand-5", name: "Pirelli" },
];

export function useTireBrands(
  _width: string,
  _aspectRatio: string,
  _rimDiameter: string,
): { data: TireBrandOption[]; isLoading: boolean } {
  return {
    data: MOCK_BRANDS,
    isLoading: false,
  };
}
