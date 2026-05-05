"use client";

import { useCallback } from "react";

import type { RoSummaryRequest, RoSummaryResponse } from "../types";

const MOCK_SUMMARY: RoSummaryResponse = {
  headline: "Standard maintenance visit — oil change and tire rotation requested.",
  sections: [],
};

export function useRoSummary(_estimateId: string) {
  return {
    data: MOCK_SUMMARY,
    hasCached: true,
    generate: useCallback((_body: RoSummaryRequest) => {}, []),
    isPending: false,
    isError: false,
    error: null,
    reset: () => {},
  };
}
