"use client";

import { useCallback } from "react";

import type { TireStorageItem, TireStorageStatusBody } from "../types";

export function useTireStorageMutations(_itemId: string) {
  const saveItemMutate = useCallback(
    (_body: Partial<TireStorageItem>) => {},
    []
  );
  const updateStatusMutate = useCallback(
    (_body: TireStorageStatusBody) => {},
    []
  );

  const saveItem = {
    mutate: saveItemMutate,
    mutateAsync: async (_body: Partial<TireStorageItem>) => {},
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };

  const updateStatus = {
    mutate: updateStatusMutate,
    mutateAsync: async (_body: TireStorageStatusBody) => {},
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };

  return { saveItem, updateStatus };
}
