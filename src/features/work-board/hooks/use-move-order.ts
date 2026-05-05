import { useCallback, useState } from "react";

import type { WorkboardFilters } from "../types";

interface MoveOrderParams {
  orderId: string;
  sourceColumnId: string;
  targetColumnId: string;
  sourceIndex: number;
  targetIndex: number;
}

export function useMoveOrder(_filters?: WorkboardFilters) {
  const [isPending] = useState(false);

  const mutate = useCallback((_params: MoveOrderParams) => {
    // no-op in mock mode
  }, []);

  return { mutate, isPending };
}
