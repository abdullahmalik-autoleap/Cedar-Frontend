import {
  type RepairOrderListFilters,
  countActiveBaseOrderFilters,
  serializeBaseOrderFilters,
} from "@/shared/types/order-filters";

/** Payment filter values for the repair orders list. */
export type RoPaymentFilter = "" | "unpaid" | "partial" | "paid";

// ---------------------------------------------------------------------------
// Filter state
// ---------------------------------------------------------------------------

export interface RoFilters extends RepairOrderListFilters {}

export const EMPTY_RO_FILTERS: RoFilters = {
  techs: [],
  workFlowStatus: "",
  tags: [],
  customerTags: [],
  authorizationStatus: "",
  orderStatus: "",
  finalizeType: [],
  serviceWriter: "",
};

export function countActiveRoFilters(f: RoFilters): number {
  return countActiveBaseOrderFilters(f, f.workFlowStatus ? 1 : 0);
}

/** Convert RO filters to URLSearchParams for the /estimates/orderList endpoint. */
export function serializeRoFilters(f: RoFilters): URLSearchParams {
  return serializeBaseOrderFilters(f, { workFlowStatus: f.workFlowStatus });
}
