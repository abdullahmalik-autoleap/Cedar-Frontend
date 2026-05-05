"use client";

import { useCallback, useMemo, useState } from "react";

import type { OilChangeStickerValues } from "@/features/printing/types";

const DEFAULT_VALUES: OilChangeStickerValues = {
  shopName: "",
  shopPhone: "",
  nextDate: "",
  nextMileage: "",
  oilType: "",
};

export const useOilChangeSticker = (seed?: Partial<OilChangeStickerValues>) => {
  const initial = useMemo(() => ({ ...DEFAULT_VALUES, ...seed }), [seed]);
  const [values, setValues] = useState<OilChangeStickerValues>(initial);

  const setValue = useCallback((key: keyof OilChangeStickerValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  return { values, setValue };
};
