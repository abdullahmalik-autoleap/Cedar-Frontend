import {
  type WorkboardQueryFilters,
  countActiveBaseOrderFilters,
  serializeBaseOrderFilters,
} from "@/shared/types/order-filters";

// ---------------------------------------------------------------------------
// API types (previously in @/services/api/types) — local stubs
// ---------------------------------------------------------------------------

export interface WorkflowColumn {
  _id: string;
  name: string;
  order: number;
  color?: string;
}

export interface WorkboardOrderTag {
  _id?: string;
  tagId: string;
  name: string;
  iconId: string;
  icon: string;
}

export interface WorkboardOrderCard {
  orderId: string;
  code: string;
  invCode?: string;
  title: string;
  search: string;
  searchTerm: string;
  orderStatus: string;
  workFlowStatus: { name: string; statusId: string };
  isArchived: boolean;
  isFinalized: boolean;
  finalizeType: string;
  authorized: boolean;
  authorizationStatus: string;
  isPaidFull: boolean;
  isPaidPartial: boolean;
  isSyncedWithQBO: boolean;
  isDepositPaid: boolean;
  isThirdPartyRo: boolean;
  workFlowDate: string;
  workFlowUpdatedBy: string;
  total: number;
  paid: number;
  writeOff: number;
  billableHours: number;
  totalServices: number;
  completedServices: number;
  totalInspections: number;
  completedInspections: number;
  techRequestServices: number;
  officeRequestServices: number;
  itemOrdered: number;
  itemDelivered: number;
  itemsWithCore: unknown[];
  attachmentCount: number;
  customer?: {
    customerId: string;
    fullName: string;
    displayName: string;
    isFleetCustomer: boolean;
    companyName: string;
    email: string;
    tags: unknown[];
  };
  vehicle?: {
    vehicleId?: string;
    name?: string;
    imgUrl?: string;
  };
  services: unknown[];
  tags: WorkboardOrderTag[];
  appointments: unknown[];
  priority?: {
    priorityId: string;
    name: string;
    color: string;
    order: number;
  };
  serviceWriter?: {
    serviceWriterId: string;
    name: string;
  };
  restriction?: { status: string };
  invoiceRestriction?: { status: string; accessRequests: unknown[] };
}

export interface WorkboardEnhancedTag {
  _id: string;
  name: string;
  color?: string;
  iconId: string;
  icon: string;
  iconName?: string;
  tagCategory?: string;
  category?: string;
  isFavorite?: boolean;
  lastUsedAt?: string;
}

export interface WorkboardTech {
  _id: string;
  firstName: string;
  lastName: string;
  initials: string;
}

export interface WorkboardCountItem {
  _id: string;
  totalCount: number;
  techFlagCount: number;
  officeFlagCount: number;
}

export interface CreateEnhancedTagBody {
  name: string;
  type: string;
  color: string;
  iconId: string;
  tagCategory: string;
  icon: string;
  iconName: string;
}

export interface EstimateDetailsTagPayload {
  _id: string;
  name: string;
  tagId: string;
  iconId: string;
  icon: string;
}

export interface WorkboardOrdersResponse {
  workflows: {
    _id: string;
    name: string;
    orders: WorkboardOrderCard[];
    totalCount: number;
  }[];
}

export interface ChangeWorkflowRequest {
  targetIndex: number;
  sourceIndex: number;
  sourceKanbanId: string;
  kanbanId: string;
  orderId: string;
  orderStatus: string;
  order: WorkboardOrderCard;
  siblings: Record<string, unknown>;
  browserSessionId: number;
}

// ---------------------------------------------------------------------------
// Filter state
// ---------------------------------------------------------------------------

export interface WorkboardFilters extends WorkboardQueryFilters {}

export const EMPTY_FILTERS: WorkboardFilters = {
  techs: [],
  priorities: [],
  tags: [],
  customerTags: [],
  authorizationStatus: "",
  orderStatus: "",
  finalizeType: [],
  serviceWriter: "",
};

export function countActiveFilters(f: WorkboardFilters): number {
  return countActiveBaseOrderFilters(f, f.priorities.length > 0 ? 1 : 0);
}

/** Convert filters to URLSearchParams entries for the orders endpoint. */
export function serializeFilters(f: WorkboardFilters): URLSearchParams {
  return serializeBaseOrderFilters(f, { priorities: f.priorities });
}

export const WorkboardView = {
  KANBAN: "kanban",
  LIST: "list",
  TILES: "tiles",
  THROUGHPUT: "throughput",
} as const;
export type WorkboardView = (typeof WorkboardView)[keyof typeof WorkboardView];

/** Merged column model used by the UI — column config + its cards + count metadata. */
export interface WorkboardColumn {
  config: WorkflowColumn;
  orders: WorkboardOrderCard[];
  totalCount: number;
  techFlagCount: number;
  officeFlagCount: number;
}

export function parseWorkboardView(raw: string | null): WorkboardView {
  if (raw === WorkboardView.LIST) return WorkboardView.LIST;
  if (raw === WorkboardView.TILES) return WorkboardView.TILES;
  if (raw === WorkboardView.THROUGHPUT) return WorkboardView.THROUGHPUT;
  return WorkboardView.KANBAN;
}

export function mergeWorkboardColumns(
  structure: WorkflowColumn[],
  workflows: { _id: string; orders: WorkboardOrderCard[]; totalCount: number }[],
  counts: WorkboardCountItem[] | Record<string, unknown>
): WorkboardColumn[] {
  const ordersMap = new Map(workflows.map((w) => [w._id, w]));
  const countsArray = Array.isArray(counts) ? counts : [];
  const countsMap = new Map(countsArray.map((c) => [c._id, c]));

  return [...structure]
    .sort((a, b) => a.order - b.order)
    .map((col) => {
      const wf = ordersMap.get(col._id);
      const ct = countsMap.get(col._id);
      return {
        config: col,
        orders: wf?.orders ?? [],
        totalCount: ct?.totalCount ?? wf?.totalCount ?? 0,
        techFlagCount: ct?.techFlagCount ?? 0,
        officeFlagCount: ct?.officeFlagCount ?? 0,
      };
    });
}
