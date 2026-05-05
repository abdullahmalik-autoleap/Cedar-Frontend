"use client";

import { useCallback } from "react";

import { MOCK_PULSE } from "../lib/mock-data";
import type { CommandCenterPulse } from "../types";

interface UseKpiRangeOptions {
  date: string;
  enabled: boolean;
}

export const useKpiRange = ({ }: UseKpiRangeOptions) => {
  const data: CommandCenterPulse = MOCK_PULSE;

  return {
    data,
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: useCallback(() => {}, []),
  };
};
