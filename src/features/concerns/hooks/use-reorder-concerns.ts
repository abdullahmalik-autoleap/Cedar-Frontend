"use client";

interface UseReorderConcernsArgs {
  companyId: string | null;
  shopId: string | null;
}

const noop = (_updates: Array<{ id: string; position: number }>) => {};

export function useReorderConcerns(_options: UseReorderConcernsArgs) {
  return {
    mutate: noop,
    mutateAsync: async (_updates: Array<{ id: string; position: number }>) => {},
    isPending: false,
    isError: false,
    error: null,
    isSuccess: false,
    reset: () => {},
  };
}
