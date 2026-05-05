"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { buildApiScope } from "@/shared/lib/api-scope";
import { FeatureKey, track } from "@/shared/lib/analytics";

import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";
import { repairOrderKeys } from "../lib/mock-query-keys";
import { workboardKeys } from "../lib/mock-query-keys";

import { ensureRepairOrderShell } from "../lib/ensure-repair-order-shell";
import type { RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";
import { postRepairOrderConcerns } from "../lib/post-repair-order-concerns";

export interface CreateRepairOrderMutationResult {
  estimateId: string;
  saved: unknown;
  savedConcerns: { draftId: string; record: { _id: string } }[];
}

interface UseCreateRepairOrderMutationOptions {
  onSuccess?: (result: CreateRepairOrderMutationResult) => void;
}

export function useCreateRepairOrderMutation(
  companyId: string | null,
  shopId: string | null,
  options?: UseCreateRepairOrderMutationOptions
) {
  const qc = useQueryClient();
  const scope = buildApiScope(companyId, shopId);

  return useMutation({
    mutationFn: async (input: {
      customer: Customer;
      vehicle: CustomerVehicleDetail;
      concernDrafts: RepairOrderConcernDraft[];
    }) => {
      const { estimateId, saved } = await ensureRepairOrderShell(input.customer, input.vehicle, scope);
      const savedConcerns = await postRepairOrderConcerns(estimateId, input.concernDrafts, scope);
      return { estimateId, saved, savedConcerns };
    },
    onSuccess: (result) => {
      track("repair_orders.created", {
        action: "created",
        company_id: companyId ?? undefined,
        estimate_id: result.estimateId,
        feature: FeatureKey.REPAIR_ORDERS,
        concern_count: result.savedConcerns.length,
        shop_id: shopId ?? undefined,
      });
      void qc.invalidateQueries({ queryKey: repairOrderKeys.all });
      void qc.invalidateQueries({ queryKey: workboardKeys.all });
      options?.onSuccess?.(result);
    },
  });
}
