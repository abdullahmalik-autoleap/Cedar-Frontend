"use client";

import { useCallback } from "react";

interface MagicNotesInput {
  itemName: string;
  color: number;
  conditions: string[];
  existingCannedNotes: string[];
}

export function useMagicNotes() {
  const mutate = useCallback((_input: MagicNotesInput) => {}, []);
  return {
    mutate,
    mutateAsync: async (_input: MagicNotesInput) =>
      "Inspection item reviewed. Condition within normal operating parameters.",
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
