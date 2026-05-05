"use client";

import type { NapaOnlineOrdersResponse } from "../types";

export interface UseNapaOnlineOrdersParams {
  orderId: string | null | undefined;
  companyId: string | null | undefined;
  shopId: string | null | undefined;
  /** Caller-controlled gate (feature flag + concern trigger). */
  enabled: boolean;
}

export interface UseNapaOnlineOrdersResult {
  data: NapaOnlineOrdersResponse | undefined;
  isLoading: boolean;
  error: Error | null;
}

const MOCK_RESPONSE: NapaOnlineOrdersResponse = { parts: [] };

export function useNapaOnlineOrders({
  enabled,
  orderId,
}: UseNapaOnlineOrdersParams): UseNapaOnlineOrdersResult {
  return {
    data: enabled && orderId ? MOCK_RESPONSE : undefined,
    isLoading: false,
    error: null,
  };
}
