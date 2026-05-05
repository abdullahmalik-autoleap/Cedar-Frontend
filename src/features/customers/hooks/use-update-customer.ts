"use client";

import { useState } from "react";

interface CustomerContactsUpdatePayload {
  contacts: Array<{
    contactType: string;
    contactSource: string;
    label: string;
    value: string;
    isActive: boolean;
    isPrimary: boolean;
    isMarketingNotifEnabled: boolean;
    isOperationalNotifEnabled: boolean;
    _id?: string;
  }>;
}

interface CustomerUpdateBody {
  _id: string;
  [key: string]: unknown;
}

interface CustomerSavePayload {
  contacts: CustomerContactsUpdatePayload;
  customer: CustomerUpdateBody;
}

export function useUpdateCustomerMutation(
  _customerId: string,
  _companyId: string | null,
  _shopId: string | null
) {
  const [isPending, setIsPending] = useState(false);

  return {
    mutate: (_payload: CustomerSavePayload, options?: { onSuccess?: () => void; onError?: (err: Error) => void }) => {
      setIsPending(true);
      setTimeout(() => {
        setIsPending(false);
        options?.onSuccess?.();
      }, 500);
    },
    mutateAsync: async (_payload: CustomerSavePayload) => {
      setIsPending(true);
      await new Promise((r) => setTimeout(r, 500));
      setIsPending(false);
      return {};
    },
    isPending,
    isError: false,
    error: null,
    reset: () => {},
  };
}
