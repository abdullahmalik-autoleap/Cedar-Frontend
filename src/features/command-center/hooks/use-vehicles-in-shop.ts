"use client";

import { useCallback } from "react";

import { MOCK_VEHICLES_DATA } from "../lib/mock-data";

export const useVehiclesInShop = () => {
  return {
    data: MOCK_VEHICLES_DATA,
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: useCallback(() => {}, []),
  };
};
