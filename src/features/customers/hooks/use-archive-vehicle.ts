"use client";

import { useState } from "react";

import type { CustomerVehicleDetail } from "../types";

export function useArchiveVehicleMutation(
  _customerId: string,
  _companyId: string | null,
  _shopId: string | null
) {
  const [isPending, setIsPending] = useState(false);

  return {
    mutate: (
      _payload: { vehicle: CustomerVehicleDetail; isActive: boolean },
      options?: { onSuccess?: () => void; onError?: (err: Error) => void }
    ) => {
      setIsPending(true);
      setTimeout(() => {
        setIsPending(false);
        options?.onSuccess?.();
      }, 400);
    },
    mutateAsync: async (_payload: { vehicle: CustomerVehicleDetail; isActive: boolean }) => {
      setIsPending(true);
      await new Promise((r) => setTimeout(r, 400));
      setIsPending(false);
      return {};
    },
    isPending,
    isError: false,
    error: null,
    reset: () => {},
  };
}
