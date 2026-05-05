"use client";

import { useMutation } from "@tanstack/react-query";

import type {
  LaborTimeEstimateErrorBody,
  LaborTimeEstimateResult,
  LaborTimeEstimateSelectionSummary,
} from "../lib/labor-time-estimate-types";

async function postLaborTimeEstimate(
  selectionSummary: LaborTimeEstimateSelectionSummary
): Promise<LaborTimeEstimateResult> {
  const res = await fetch("/api/labor-lookup/estimate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ selectionSummary }),
  });
  const data = (await res.json().catch(() => null)) as LaborTimeEstimateResult | LaborTimeEstimateErrorBody | null;
  if (!res.ok || !data || typeof data !== "object" || !("labor_hours" in data)) {
    const errBody = data as LaborTimeEstimateErrorBody | null;
    const message =
      errBody && typeof errBody.error === "string" && errBody.error.trim()
        ? errBody.error
        : `Labor estimate failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export function useLaborTimeEstimate() {
  return useMutation({
    mutationFn: postLaborTimeEstimate,
  });
}
