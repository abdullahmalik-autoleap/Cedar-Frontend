"use client";

interface UseArchiveConcernOptions {
  companyId: string | null;
  shopId: string | null;
}

const noop = (_concernId: string) => {};

export function useArchiveConcern(_options: UseArchiveConcernOptions) {
  return {
    mutate: noop,
    mutateAsync: async (_concernId: string) => {},
    isPending: false,
    isError: false,
    error: null,
    isSuccess: false,
    reset: () => {},
  };
}
