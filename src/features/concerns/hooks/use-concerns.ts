"use client";

import type { Concern } from "@/features/concerns/types";

const MOCK_CONCERNS: Concern[] = [];

export function useConcerns(_companyId: string | null, _shopId: string | null, _enabled = true) {
  return {
    data: MOCK_CONCERNS,
    isLoading: false,
    isError: false,
    error: null,
  };
}
