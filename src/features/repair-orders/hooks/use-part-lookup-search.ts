"use client";

import { useQuery } from "@tanstack/react-query";

export interface PartLookupTerm {
  partTerminologyId: number;
  name: string;
  isCommon: boolean;
}

export interface PartLookupPosition {
  positionId: number;
  position: string;
}

async function fetchPartLookupSearch(q: string): Promise<PartLookupTerm[]> {
  const qs = new URLSearchParams({ q, limit: "30" });
  const res = await fetch(`/api/repair-orders/part-lookups/search?${qs.toString()}`);
  if (!res.ok) throw new Error(`Part lookup search failed (${res.status.toString()})`);
  const data = (await res.json()) as { parts: PartLookupTerm[] };
  return data.parts;
}

async function fetchPartLookupPositions(partTerminologyId: number): Promise<PartLookupPosition[]> {
  const qs = new URLSearchParams({ partTerminologyId: String(partTerminologyId) });
  const res = await fetch(`/api/repair-orders/part-lookups/positions?${qs.toString()}`);
  if (!res.ok) throw new Error(`Part lookup positions failed (${res.status.toString()})`);
  const data = (await res.json()) as { positions: PartLookupPosition[] };
  return data.positions;
}

/** Debounced part lookup search. Returns top terms matching `query`. */
export function usePartLookupSearch(query: string) {
  return useQuery({
    queryKey: ["part-lookup-search", query],
    queryFn: () => fetchPartLookupSearch(query),
    staleTime: 5 * 60 * 1000,
    placeholderData: (prev) => prev,
  });
}

/** Positions for a selected part terminology ID. Only fetched when `partTerminologyId` is set. */
export function usePartLookupPositions(partTerminologyId: number | null) {
  return useQuery({
    queryKey: ["part-lookup-positions", partTerminologyId],
    queryFn: () => fetchPartLookupPositions(partTerminologyId!),
    enabled: partTerminologyId != null,
    staleTime: 30 * 60 * 1000,
  });
}
