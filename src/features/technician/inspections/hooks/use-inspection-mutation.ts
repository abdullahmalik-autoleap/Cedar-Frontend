"use client";

import { useCallback } from "react";

import type { InspectionDetail } from "../types";

export function useInspectionMutation(
  _inspectionId: string,
  _estimateId: string
) {
  const mutate = useCallback((_body: InspectionDetail) => {}, []);
  return {
    mutate,
    mutateAsync: async (_body: InspectionDetail) => ({
      id: _inspectionId,
      message: "ok",
    }),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
