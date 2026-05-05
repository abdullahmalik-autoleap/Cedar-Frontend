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

export function useInvoiceOutstandingKpi(
  _body: Record<string, unknown> | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return MOCK_QUERY;
}

export function useInvoiceOutstandingList(
  _body: Record<string, unknown> | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return MOCK_QUERY;
}
