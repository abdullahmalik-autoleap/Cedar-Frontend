"use client";

export function useCommissionReport(
  _params: Record<string, unknown> | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return {
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: () => Promise.resolve({ data: undefined }),
    isSuccess: true,
    isFetching: false,
  };
}
