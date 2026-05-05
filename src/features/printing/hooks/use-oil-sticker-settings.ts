"use client";

import type {
  OilStickerLocationAppSettingsResponse,
  UpdateOilStickerSettingsBody,
} from "@/features/printing/types";

interface UseOilStickerSettingsResult {
  data: OilStickerLocationAppSettingsResponse | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useOilStickerSettings(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _enabled = true
): UseOilStickerSettingsResult {
  return {
    data: undefined,
    isLoading: false,
    error: null,
  };
}

interface UseOilStickerPrintersResult {
  data: unknown[] | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useOilStickerPrinters(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _enabled = true
): UseOilStickerPrintersResult {
  return {
    data: [],
    isLoading: false,
    error: null,
  };
}

interface UseUpdateOilStickerSettingsResult {
  mutate: (payload: UpdateOilStickerSettingsBody) => void;
  mutateAsync: (payload: UpdateOilStickerSettingsBody) => Promise<void>;
  isPending: boolean;
  error: Error | null;
}

export function useUpdateOilStickerSettings(
  _companyId: string | null,
  _shopId: string | null
): UseUpdateOilStickerSettingsResult {
  return {
    mutate: () => {},
    mutateAsync: async () => {},
    isPending: false,
    error: null,
  };
}
