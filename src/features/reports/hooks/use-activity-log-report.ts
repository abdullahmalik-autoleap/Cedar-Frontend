"use client";

interface ActivityLogParams {
  page: number;
  limit: number;
  sortKey: string;
  sortOrder: 1 | -1;
  startDate: string;
  endDate: string;
}

interface ActivityLogRangeParams {
  sortKey: string;
  sortOrder: 1 | -1;
  startDate: string;
  endDate: string;
}

const MOCK_ACTIVITY_LOG = {
  data: { records: [], totalCount: 0 },
  isLoading: false,
  isError: false,
  error: null,
  refetch: () => Promise.resolve({ data: { records: [], totalCount: 0 } }),
  isSuccess: true,
  isFetching: false,
};

export function useActivityLogReport(
  _params: ActivityLogParams | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return MOCK_ACTIVITY_LOG;
}

export function useActivityLogActors(
  _rangeParams: ActivityLogRangeParams | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return {
    data: [] as string[],
    isLoading: false,
    isError: false,
    error: null,
    refetch: () => Promise.resolve({ data: [] }),
    isSuccess: true,
    isFetching: false,
  };
}

export function useActivityLogAllRecords(
  _rangeParams: ActivityLogRangeParams | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  _isEnabled: boolean
) {
  return MOCK_ACTIVITY_LOG;
}
