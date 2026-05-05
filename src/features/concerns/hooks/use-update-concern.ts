"use client";

import type { UpsertConcernCatalogRequest } from "@/features/concerns/types";

interface UpdateConcernVariables {
  concernId: string;
  body: UpsertConcernCatalogRequest;
}

interface UseUpdateConcernOptions {
  companyId: string | null;
  shopId: string | null;
}

const noop = (_vars: UpdateConcernVariables) => {};

export function useUpdateConcern(_options: UseUpdateConcernOptions) {
  return {
    mutate: noop,
    mutateAsync: async (_vars: UpdateConcernVariables) => {},
    isPending: false,
    isError: false,
    error: null,
    isSuccess: false,
    reset: () => {},
  };
}
