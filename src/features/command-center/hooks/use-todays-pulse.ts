"use client";

import { useCallback } from "react";

import { MOCK_PRIOR_PULSE, MOCK_PULSE } from "../lib/mock-data";

export const useTodaysPulse = () => {
  return {
    data: MOCK_PULSE,
    priorData: MOCK_PRIOR_PULSE,
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: useCallback(() => {}, []),
  };
};
