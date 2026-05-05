"use client";

import { useCallback } from "react";

import type { UnreadAlertsResponse } from "../../types";

const MOCK_ALERTS: UnreadAlertsResponse = {
  unreadAlerts: [],
};

export function useTechUnreadAlerts() {
  return {
    data: MOCK_ALERTS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_ALERTS }),
  };
}

export function useAcknowledgeAlerts() {
  const mutate = useCallback((_alertIds: string[]) => {}, []);
  return {
    mutate,
    mutateAsync: async (_alertIds: string[]) => {},
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
