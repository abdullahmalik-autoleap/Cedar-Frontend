"use client";

import { useCallback } from "react";

import { FeatureKey, track } from "@/shared/lib/analytics";

import { isMileageRequired, isPendingService, type MileageRequiredResponse } from "../../types";

export const ServiceWorkAction = {
  START: "start",
  RESUME: "resume",
  PAUSE: "pause",
  COMPLETE: "complete",
  RESTART: "restart",
} as const;
export type ServiceWorkAction =
  (typeof ServiceWorkAction)[keyof typeof ServiceWorkAction];

export interface ServiceWorkMutationInput {
  action: ServiceWorkAction;
  title: string;
  workId: string;
  forceStart?: boolean;
}

export class MileageRequiredError extends Error {
  constructor(public readonly data: MileageRequiredResponse) {
    super("Mileage entry required before starting service");
    this.name = "MileageRequiredError";
  }
}

export function useServiceWorkMutation(_estimateId: string) {
  const mutate = useCallback((_input: ServiceWorkMutationInput) => {}, []);
  return {
    mutate,
    mutateAsync: async (_input: ServiceWorkMutationInput) => ({}),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}

export { isMileageRequired, isPendingService };
