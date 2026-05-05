"use client";

import type { UpsertConcernCatalogRequest } from "@/features/concerns/types";

interface UseCreateConcernOptions {
  companyId: string | null;
  shopId: string | null;
}

const noop = (_body: UpsertConcernCatalogRequest) => {};

export function useCreateConcern(_options: UseCreateConcernOptions) {
  return {
    mutate: noop,
    mutateAsync: async (_body: UpsertConcernCatalogRequest) => {},
    isPending: false,
    isError: false,
    error: null,
    isSuccess: false,
    reset: () => {},
  };
}
