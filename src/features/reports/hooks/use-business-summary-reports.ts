"use client";

interface ReportsDateRangeBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
}

export function useBusinessSummaryReport(
  _body: ReportsDateRangeBody | null,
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
