interface MotorGuideFilters {
  engineCode?: string;
  countryCode?: string;
  subModel?: string;
  [key: string]: string | undefined;
}

// ── Repair Guide (Motor) ────────────────────────────────────────

export const RepairGuideTab = {
  OVERVIEW: "overview",
  PROCEDURES: "procedures",
  WIRING: "wiring",
  SPECIFICATIONS: "specifications",
  BULLETINS: "bulletins",
  ASK: "ask",
} as const;
export type RepairGuideTab = (typeof RepairGuideTab)[keyof typeof RepairGuideTab];

export interface RepairGuideOpenContext {
  shopVehicleId: string;
  /**
   * Motor catalog / base vehicle id for `/motors/*` APIs only.
   * Omitted when the vehicle record has no linkage — never use {@link shopVehicleId} here.
   */
  motorCatalogVehicleId?: string;
  motorGuideFilters?: MotorGuideFilters;
  vehicleDisplayName: string;
  isMotorConnected: boolean;
  /** Reserved for RO-scoped assistant / grounding (not yet wired in Next flyout). */
  estimateId?: string;
  /** Reserved for RO-scoped assistant / grounding (not yet wired in Next flyout). */
  serviceId?: string;
  serviceTitle?: string;
}

// ── MOTOR Maintenance Intervals ─────────────────────────────────

export interface MotorMaintenanceIntervalLink {
  Href: string;
  Rel: string;
}

export interface MotorMaintenanceInterval {
  Interval: number;
  Links: MotorMaintenanceIntervalLink[];
}

export interface MotorMaintenanceIntervalsResponse {
  intervals: MotorMaintenanceInterval[];
}

export interface MotorMaintenanceTaxonomy {
  LiteralName?: string;
  Action?: string;
  CommonName?: string;
  SystemName?: string;
  GroupName?: string;
  SubGroupName?: string;
  TaxonomyID?: number | string;
  InfoObject?: { Description?: string; InfoObjectID?: number | string };
}

export interface MotorMaintenanceItem {
  MaintenanceScheduleID?: number | string;
  FrequencyCode?: string;
  FrequencyDescription?: string;
  IntervalKilometer?: number;
  IntervalMile?: number;
  IntervalMonth?: number;
  SevereServiceDescription?: string;
}

export interface MotorMaintenanceApplication {
  ApplicationID?: number | string;
  Taxonomy?: MotorMaintenanceTaxonomy;
  Items?: MotorMaintenanceItem[];
  EstimatedWorkTimes?: unknown[];
  Category?: string;
  IsActive?: boolean;
}

export interface MotorMaintenanceForIntervalResponse {
  Attributes?: Record<string, unknown>;
  Intervals?: Array<{ Interval: number; Applications?: unknown[] }>;
  Applications?: MotorMaintenanceApplication[];
}

// ── Carfax History ──────────────────────────────────────────────

export interface CarfaxServiceCategory {
  serviceName: string;
  dateOfLastService?: string;
  odometerOfLastService?: number | string;
}

export interface CarfaxDisplayRecord {
  displayDate?: string;
  odometer?: string;
  type?: string;
  text?: string[];
}

export interface CarfaxHistoryResponse {
  vehicle?: Record<string, unknown>;
  carfaxRequest?: Record<string, unknown>;
  serviceHistory?: {
    vin?: string;
    make?: string;
    model?: string;
    year?: string | number;
    numberOfServiceRecords?: number;
    serviceCategories?: CarfaxServiceCategory[];
    displayRecords?: CarfaxDisplayRecord[];
  };
}

// ── AutoLeap Prior Repair History (by vehicle) ──────────────────

export interface PriorRepairService {
  _id?: string;
  title: string;
  titleFR?: string;
  category?: string;
  serviceTotal?: number | { total?: number };
  status?: string;
  saleStatus?: string;
  serviceStatus?: string;
  serviceStatusUpdatedAt?: string;
  createdAt?: string;
}

export interface PriorRepairOrder {
  _id: string;
  code?: string;
  createdAt?: string;
  services?: PriorRepairService[];
  customer?: { fullName?: string; customerId?: string };
  total?: { total?: number };
}

export interface PriorRepairHistoryResponse {
  vehicleInfo?: Record<string, unknown>;
  orderInfo?: {
    currentOwner?: PriorRepairOrder[];
    previousOwner?: PriorRepairOrder[];
  };
}

// ── RO Summary (AI Briefing) ────────────────────────────────────

export const RoSummarySectionType = {
  CONCERNS: "concerns",
  SHOP_NOTES: "shop_notes",
  UPSELL_OPPORTUNITIES: "upsell_opportunities",
  MAINTENANCE_DUE: "maintenance_due",
  RECENT_HISTORY: "recent_history",
  DEFERRED_WORK: "deferred_work",
} as const;
export type RoSummarySectionType =
  (typeof RoSummarySectionType)[keyof typeof RoSummarySectionType];

export const RoSummaryDataSource = {
  CARFAX: "carfax",
  AUTOLEAP: "autoleap",
  MOTOR: "motor",
  ORDER: "order",
} as const;
export type RoSummaryDataSource =
  (typeof RoSummaryDataSource)[keyof typeof RoSummaryDataSource];

export const RoSummarySeverity = {
  INFO: "info",
  WARNING: "warning",
  ATTENTION: "attention",
} as const;
export type RoSummarySeverity =
  (typeof RoSummarySeverity)[keyof typeof RoSummarySeverity];

export interface RoSummaryDataPoint {
  label: string;
  detail: string;
  source: RoSummaryDataSource;
  severity?: RoSummarySeverity;
}

export interface RoSummarySection {
  type: RoSummarySectionType;
  title: string;
  narrative: string;
  dataPoints: RoSummaryDataPoint[];
}

export interface RoSummaryResponse {
  headline: string;
  sections: RoSummarySection[];
}

export interface RoSummaryRequest {
  estimateId: string;
  vehicleId: string;
  vehicleDisplayName: string;
  vehicleYear?: number;
  currentMileage?: number;
  motorVehicleId?: string;
  motorEN?: string;
  motorCO?: string;
  motorSM?: string;
  isMotorConnected?: boolean;
  isCarfaxConnected?: boolean;
  concerns: Array<{ notes: string; services?: Array<{ title: string }> }>;
  shopNotes?: string;
  currentServices: Array<{ title: string; status?: string }>;
}

// ── Deferred Services (vehicle-based) ───────────────────────────

export interface DeferredServiceItem {
  _id?: string;
  title?: string;
  serviceStatus?: string;
  serviceTotal?: number | { total?: number; grandTotal?: number };
  serviceStatusUpdatedAt?: string;
  createdAt?: string;
  category?: string;
  orderCode?: string;
  [key: string]: unknown;
}

export interface VehicleDeferredServicesResponse {
  services: DeferredServiceItem[];
  [key: string]: unknown;
}
