"use client";

import { useCallback } from "react";

export function useServiceNotes(
  _estimateId: string | undefined,
  _serviceId: string | undefined
) {
  return {
    data: "",
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: "" }),
  };
}

export function useServiceNotesMutation(
  _estimateId: string | undefined,
  _serviceId: string | undefined
) {
  const mutate = useCallback((_notes: string) => {}, []);
  return {
    mutate,
    mutateAsync: async (_notes: string) => "",
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
