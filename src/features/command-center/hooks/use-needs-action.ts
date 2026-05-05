import { useMemo } from "react";

import { rowHasPartsAwaiting } from "../lib/vehicle-row-utils";
import type { NeedsActionCounts, VehiclesInShopViewModel } from "../types";

const EMPTY_COUNTS: NeedsActionCounts = {
  unresolvedTechFlags: 0,
  unresolvedOfficeFlags: 0,
  pendingRequests: 0,
  partsAwaiting: 0,
};

export const useNeedsAction = (
  vehiclesData: VehiclesInShopViewModel | undefined,
  pendingRequestsCount: number
) =>
  useMemo<NeedsActionCounts>(() => {
    if (!vehiclesData) {
      if (pendingRequestsCount > 0) {
        return {
          ...EMPTY_COUNTS,
          pendingRequests: pendingRequestsCount,
        };
      }
      return EMPTY_COUNTS;
    }

    const unresolvedTechFlags = vehiclesData.rows.reduce((total, row) => total + (row.techRequestServices ?? 0), 0);
    const unresolvedOfficeFlags = vehiclesData.rows.reduce((total, row) => total + (row.officeRequestServices ?? 0), 0);
    const partsAwaiting = vehiclesData.rows.filter((row) => rowHasPartsAwaiting(row)).length;

    return {
      unresolvedTechFlags,
      unresolvedOfficeFlags,
      pendingRequests: pendingRequestsCount,
      partsAwaiting,
    };
  }, [pendingRequestsCount, vehiclesData]);
