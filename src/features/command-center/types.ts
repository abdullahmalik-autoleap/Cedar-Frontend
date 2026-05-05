// ── Locally-defined types (previously imported from @/services/api/types) ────
// These replace the deleted services layer. Shapes are kept identical so the UI
// continues to render with mock data.

export interface WorkboardOrderServiceTech {
  name: string;
  role: string;
  techId: string;
  initials: string;
  registrationNumber: string;
}

export interface WorkboardOrderService {
  _id: string;
  title: string;
  authorized?: boolean;
  tech?: WorkboardOrderServiceTech;
}

export interface WorkboardOrderCard {
  orderId: string;
  code: string;
  orderStatus: string;
  isArchived?: boolean;
  isFinalized?: boolean;
  isPaidFull?: boolean;
  isPaidPartial?: boolean;
  isDepositPaid?: boolean;
  techRequestServices?: number;
  officeRequestServices?: number;
  totalServices?: number;
  completedServices?: number;
  itemOrdered?: number;
  itemDelivered?: number;
  vehicle?: {
    name: string;
    imgUrl?: string;
  };
  customer?: {
    displayName: string;
    fullName?: string;
    customerId?: string;
  };
  services: WorkboardOrderService[];
}

export interface WorkboardWorkflowWithOrders {
  _id: string;
  name: string;
  orders: WorkboardOrderCard[];
  totalCount: number;
  techFlagCount: number;
  officeFlagCount: number;
}

export interface DashboardKeyIndicator {
  title: string;
  value: number;
  valueUnit: "c" | "p" | "n" | string;
  perc?: { value: number };
}

export interface Appointment {
  _id: string;
  title: string;
  start: string;
  startDateTime: string;
  customer?: { displayName: string };
  vehicle?: { name: string };
  techs?: Array<{ techId: string; techName: string }>;
}

export interface Tech {
  _id: string;
  firstName: string;
  lastName: string;
  initials: string;
  registrationNumber?: string;
  clockedIn: boolean;
}

// ── Feature-specific types ───────────────────────────────────────────────────

export type TeamStatus = "working" | "available" | "off";

export type CommandCenterDragKind = "vehicleRow" | "tech" | null;

export interface TeamRosterEntry {
  techId: string;
  fullName: string;
  initials: string;
  registrationNumber: string;
  status: TeamStatus;
  activeVehicleLabel: string | null;
  activeServiceLabel: string | null;
  activeOrderId: string | null;
  isHelper: boolean;
}

export interface TeamRosterGroups {
  working: TeamRosterEntry[];
  available: TeamRosterEntry[];
  off: TeamRosterEntry[];
}

export interface StageCount {
  stageId: string;
  stageName: string;
  count: number;
  techFlagCount: number;
  officeFlagCount: number;
}

export interface VehiclesInShopColumn {
  config: Pick<WorkboardWorkflowWithOrders, "_id" | "name">;
  orders: WorkboardOrderCard[];
  totalCount: number;
  techFlagCount: number;
  officeFlagCount: number;
}

export interface VehiclesInShopViewModel {
  rows: WorkboardOrderCard[];
  stageCounts: StageCount[];
  columns: VehiclesInShopColumn[];
}

export interface NeedsActionCounts {
  unresolvedTechFlags: number;
  unresolvedOfficeFlags: number;
  pendingRequests: number;
  partsAwaiting: number;
}

export interface CommandCenterPulse {
  revenue: DashboardKeyIndicator | null;
  carsServiced: DashboardKeyIndicator | null;
  avgTicket: DashboardKeyIndicator | null;
  grossMarginPercent: number | null;
}

export interface ClockToggleState {
  employee: unknown;
  clockedIn: boolean;
  canToggle: boolean;
  pending: boolean;
  toggle: () => void;
}

export interface TodayScheduleViewModel {
  upcoming: Appointment[];
  completed: Appointment[];
}
