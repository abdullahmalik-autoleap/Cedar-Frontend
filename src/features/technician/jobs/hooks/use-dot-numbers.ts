"use client";

import { useCallback } from "react";

import type { DotNumberEntry, ServiceDetailResponse } from "../../types";

const MOCK_SERVICE_DETAIL: ServiceDetailResponse = {
  orderId: "order-1",
  shopId: "shop-1",
  vehicleId: "v-1",
  service: {
    title: "Full Synthetic Oil Change",
    serviceId: "svc-1",
    items: [],
  },
};

export function useServiceDetail(_estimateId: string, _serviceId: string) {
  return {
    data: MOCK_SERVICE_DETAIL,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_SERVICE_DETAIL }),
  };
}

export function useDotNumberMutation(_estimateId: string, _serviceId: string) {
  const mutate = useCallback(
    (_input: { itemId: string; dotNumbers: DotNumberEntry[] }) => {},
    []
  );
  return {
    mutate,
    mutateAsync: async (_input: {
      itemId: string;
      dotNumbers: DotNumberEntry[];
    }) => "ok",
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
