import { useCallback, useState } from "react";

import type { TeamRosterEntry } from "../types";

export interface AssignTechToServicesParams {
  orderId: string;
  tech: TeamRosterEntry;
  serviceIds: string[];
  authorizeServiceIds: string[];
}

interface MutationCallbacks {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function useAssignTech() {
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback((_params: AssignTechToServicesParams, callbacks?: MutationCallbacks) => {
    setIsPending(true);
    setTimeout(() => {
      setIsPending(false);
      callbacks?.onSuccess?.();
    }, 300);
  }, []);

  return {
    mutate,
    isPending,
    isError: false,
    error: null,
  };
}
