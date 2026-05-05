"use client";

import { useQuery } from "@tanstack/react-query";

import { listRankedConcernCatalog } from "../lib/mock-api";
import { repairOrderKeys } from "../lib/mock-query-keys";

interface UseRankedCatalogConcernsArgs {
  enabled: boolean;
  companyId: string | null;
  shopId: string | null;
}

export function useRankedCatalogConcerns({
  enabled,
  companyId,
  shopId,
}: UseRankedCatalogConcernsArgs) {
  return useQuery({
    queryKey: repairOrderKeys.rankedCatalogConcernsByShop(companyId, shopId),
    queryFn: () => listRankedConcernCatalog({ companyId, shopId }),
    enabled: enabled && companyId != null && shopId != null,
    staleTime: 30_000,
  });
}
