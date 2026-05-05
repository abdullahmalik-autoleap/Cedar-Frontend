"use client";

import { useCallback } from "react";

import { MOCK_TEAM_ROSTER } from "../lib/mock-data";

export const useTeamRoster = () => {
  return {
    groups: MOCK_TEAM_ROSTER,
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: useCallback(() => {}, []),
  };
};
