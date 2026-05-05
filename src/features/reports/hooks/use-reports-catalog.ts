"use client";

export function useReportsCatalog(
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
