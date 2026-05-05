"use client";

import type { CommissionResponse } from "../types";

const MOCK_COMMISSIONS: CommissionResponse = {
  commissionResponse: [
    {
      totalRecordsByDate: [],
      recordsByDate: [],
      totalSumAllDates: [],
    },
  ],
};

export function useTechCommissions(
  _page: number,
  _limit: number,
  _startDate: string,
  _endDate: string
) {
  return {
    data: MOCK_COMMISSIONS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_COMMISSIONS }),
  };
}
