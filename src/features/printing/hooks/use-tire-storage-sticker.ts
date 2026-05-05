"use client";

import { useCallback, useMemo, useState } from "react";

import type { TireStorageStickerValues } from "@/features/printing/types";

const DEFAULT_VALUES: TireStorageStickerValues = {
  shopName: "",
  customerName: "",
  vehicle: "",
  tireDescription: "",
  storageLocation: "",
  dateStored: "",
  pickupDate: "",
  barcodeData: "",
};

export const useTireStorageSticker = (seed?: Partial<TireStorageStickerValues>) => {
  const initial = useMemo(() => ({ ...DEFAULT_VALUES, ...seed }), [seed]);
  const [values, setValues] = useState<TireStorageStickerValues>(initial);

  const setValue = useCallback((key: keyof TireStorageStickerValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  return { values, setValue };
};
