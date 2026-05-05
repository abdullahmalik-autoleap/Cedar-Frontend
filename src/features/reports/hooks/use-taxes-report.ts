"use client";

const MOCK_QUERY = {
  data: undefined,
  isLoading: false,
  isError: false,
  error: null,
  refetch: () => Promise.resolve({ data: undefined }),
  isSuccess: true,
  isFetching: false,
};

export function useTaxStats(
  _body: Record<string, unknown> | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return MOCK_QUERY;
}

export function useTaxList(
  _body: Record<string, unknown> | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return MOCK_QUERY;
}
