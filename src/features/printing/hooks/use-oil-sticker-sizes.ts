"use client";

import type { OilStickerSizesResponse } from "@/features/printing/types";

interface UseOilStickerSizesResult {
  data: OilStickerSizesResponse | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useOilStickerSizes(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _enabled = true
): UseOilStickerSizesResult {
  return {
    data: { sizes: [] },
    isLoading: false,
    error: null,
  };
}
