"use client";

import { useState } from "react";

import type { CreateCustomerPayload, CustomerAddressDetailsResult } from "../types";

export function useCreateCustomerMutation(_companyId: string | null, _shopId: string | null) {
  const [isPending, setIsPending] = useState(false);

  return {
    mutate: (_payload: CreateCustomerPayload, options?: { onSuccess?: (data: { _id: string }) => void; onError?: (err: Error) => void }) => {
      setIsPending(true);
      setTimeout(() => {
        setIsPending(false);
        options?.onSuccess?.({ _id: `cust-${Date.now()}` });
      }, 500);
    },
    mutateAsync: async (_payload: CreateCustomerPayload) => {
      setIsPending(true);
      await new Promise((r) => setTimeout(r, 500));
      setIsPending(false);
      return { _id: `cust-${Date.now()}` };
    },
    isPending,
    isError: false,
    error: null,
    reset: () => {},
  };
}

export function useCustomerNameUnique(
  _fullNameQBO: string,
  _companyId: string | null,
  _shopId: string | null,
  _enabled = true
) {
  return {
    data: { isUnique: true },
    isFetching: false,
    isError: false,
  };
}

export function useAddressSearch(
  _search: string,
  _companyId: string | null,
  _shopId: string | null,
  _enabled = true
) {
  const mockResults = [
    { placeId: "place-1", description: "123 Main St, Springfield, IL 62704" },
    { placeId: "place-2", description: "456 Oak Ave, Springfield, IL 62701" },
    { placeId: "place-3", description: "789 Elm Blvd, Chicago, IL 60601" },
  ];

  return {
    data: mockResults,
    isFetching: false,
    isError: false,
  };
}

export function useAddressDetails(
  _placeId: string,
  _companyId: string | null,
  _shopId: string | null,
  _enabled = true
) {
  const mockDetails: CustomerAddressDetailsResult = {
    address1: "123 Main St",
    city: "Springfield",
    state: "Illinois",
    stateCode: "IL",
    zip: "62704",
    country: "United States",
    streetNumber: "123",
    route: "Main St",
  };

  return {
    data: mockDetails,
    isFetching: false,
    isError: false,
  };
}
