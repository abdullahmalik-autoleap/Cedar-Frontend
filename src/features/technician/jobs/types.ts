export interface CustomerConcern {
  _id?: string;
  notes: string;
  services?: Array<{ title: string; _id?: string }>;
}

// ── Mileage Gate (returned when service start requires mileage entry) ──

export interface MileageRequiredResponse {
  msg: "no-vin";
  required: {
    isVinRequired: boolean;
    isMileageRequired: boolean;
    isMileageOutRequired: boolean;
  };
  vehicle: {
    _id: string;
    name: string;
    VIN: string;
    ODM: Array<{ reading: number; readingDate: string; mileageMeasuringUnit?: string }>;
  };
  order: { _id: string; type: string; shopId: string; companyId: string };
  customer: { customerId: string; fullName: string };
}

export function isMileageRequired(response: unknown): response is MileageRequiredResponse {
  if (typeof response !== "object" || response === null) return false;
  const r = response as Record<string, unknown>;
  return r.msg === "no-vin" && typeof r.required === "object" && r.required !== null;
}

/** Backend returns `{ isPendingService: true }` when another service session
 *  is active and `forceStart` was not set. The caller should retry with
 *  `forceStart: true` after user confirmation. */
export function isPendingService(response: unknown): boolean {
  if (typeof response !== "object" || response === null) return false;
  return (response as Record<string, unknown>).isPendingService === true;
}

// ── Service Timer (timesheet PUT body — from production HAR capture) ──

/** Body shape matching the real Angular tech app's PUT calls.
 *  Tech-side calls omit `techId` — the backend identifies the tech from the
 *  auth token. Including `techId` makes the backend treat the call as an
 *  office-side action and generates false alerts for the tech. */
export interface ServiceTimerRequestBody {
  forceClockIn: boolean;
  title: string;
  estimateId: string;
  workId: string;
  workType: "service";
  status: "inprogress" | "pause" | "completed";
  forceStart?: boolean;
}

// ── DOT Numbers (Tire items) ────────────────────────────────────

export interface DotNumberEntry {
  dotNumber: string;
  tirePosition: string;
  _id?: string;
  tooltip?: string;
  isInvalid?: boolean;
}

/** Full service detail from GET /estimates/service/:estimateId/:serviceId */
export interface ServiceDetailResponse {
  orderId: string;
  shopId: string;
  vehicleId: string;
  service: ServiceDetailService;
}

export interface ServiceDetailItem {
  itemId: string;
  _id: string;
  type: string;
  title: string;
  count: number;
  price: number;
  subTotal: number;
  dotNumbers: DotNumberEntry[];
  tireStorageStatus?: string;
  isInStorage?: boolean;
  isReturned?: boolean;
  isTireStorageRemoved?: boolean;
  tireStorageTemplateId?: string;
  description?: string;
  brand?: string;
  model?: string;
  seasonality?: string;
}

export interface ServiceDetailService {
  title: string;
  serviceId: string;
  items: ServiceDetailItem[];
}

// ── Priority Tags ──────────────────────────────────────────────

export interface PriorityTag {
  _id: string;
  type: string;
  name: string;
  order: number;
  color: string;
}

// ── Tech Job / Estimate ────────────────────────────────────────

export interface TechJobCustomer {
  customerId: string;
  fullName: string;
  displayName: string;
  isFleetCustomer: boolean;
  companyName: string;
  email: string;
  phone: string;
  phone2?: string;
  notes: string;
  isEmail: boolean;
  isSMS: boolean;
  taxExempt: boolean;
  tags: Array<{ name: string; color: string; tagId?: string }>;
}

export interface TechJobServiceTech {
  name: string;
  initials: string;
  registrationNumber: string;
  techId: string;
  associatedAt: string;
  role: "primary" | "secondary" | "helper";
  workStatus: "new" | "inprogress" | "complete" | "pause";
}

export interface TechJobServiceTotal {
  part: number;
  labor: number;
  tire: number;
  other: number;
  sublet: number;
  hazmatFee: number;
  total: number;
  netTotal: number;
}

export interface TechJobLineItem {
  itemId: string;
  type: "labor" | "part" | "tire" | "tireStorage" | "other" | "sublet" | "hazmatFee";
  title: string;
  description: string;
  price: number;
  cost: number;
  count: number;
  subTotal: number;
  stocked: boolean;
  isTaxable: boolean;
  tags: Array<{ name: string; color: string }>;
  createdAt: string;
  pricingType?: string;
  dotNumbers?: DotNumberEntry[];
}

export interface TechJobServiceInspection {
  inspectionId: string;
  title: string;
  titleFR?: string;
  isAlCertified?: boolean;
  isTireStorageInspection?: boolean;
  includeInInvoice?: boolean;
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceAuthHistoryEntry {
  actionBy: string;
  notes: string;
  fullName: string;
  status: string;
}

export interface TechJobService {
  _id: string;
  title: string;
  serviceId?: string;
  serviceTotal: TechJobServiceTotal;
  notes: string;
  includeInInvoice: boolean;
  billableHours: number;
  workedHours: number;
  authorized: boolean;
  status: "new" | "inprogress" | "complete" | "completed" | "pause";
  saleStatus: string;
  serviceType: string;
  tech: TechJobServiceTech | null;
  hTechOne?: TechJobServiceTech | null;
  hTechTwo?: TechJobServiceTech | null;
  isOfficeFlag: boolean;
  isTechFlag: boolean;
  items: TechJobLineItem[];
  inspection?: TechJobServiceInspection;
  serviceAuthHistory?: ServiceAuthHistoryEntry[];
}

export interface TechJobPriority {
  priorityId: string;
  name: string;
  color: string;
  order: number;
}

export interface TechJobWorkflowStatus {
  name: string;
  statusId: string;
}

export interface TechJobVehicle {
  vehicleId:
    | string
    | {
        _id: string;
        name: string;
        year: number;
        make: string;
        model: string;
        VIN: string;
        trim?: string;
        engine?: string;
        licensePlateNo?: string;
        ODM?: Array<{
          reading: number;
          readingDate: string;
          mileageMeasuringUnit?: string;
        }>;
      };
  name: string;
  imgUrl?: string;
}

export interface TechJobListRecord {
  _id: string;
  code: string;
  title: string;
  customer: TechJobCustomer;
  vehicle?: TechJobVehicle;
  vehicleYear?: number;
  priority: TechJobPriority;
  workFlowStatus: TechJobWorkflowStatus;
  services: Array<{
    _id?: string;
    title?: string;
    serviceId?: string;
    status?: "new" | "inprogress" | "complete" | "completed" | "pause";
    tech: TechJobServiceTech | null;
    isOfficeFlag: boolean;
    isTechFlag: boolean;
    inspection?: TechJobServiceInspection;
  }>;
  shopNotes?: string;
  isFinalized: boolean;
  createdAt: string;
  dateForSort: string;
  tags?: Array<{ name: string; color: string; tagId?: string }>;
  serviceWriter?: { serviceWriterId: string; name: string };
  partsStatus?: string;
  estimatedHours?: number;
  address?: { fullAddress?: string; city?: string; state?: string };
}

export interface TechJobListResponse {
  records: TechJobListRecord[];
  metaData?: {
    totalRecords: number;
    page: number | null;
    limit: number;
  };
}

export interface TechJobServiceWriter {
  serviceWriterId: string;
  name: string;
}

export interface TechJobDetail extends TechJobListRecord {
  invCode?: string;
  services: TechJobService[];
  concern: CustomerConcern[];
  serviceWriter?: TechJobServiceWriter;
  customerInfo?: {
    _id: string;
    email: string;
    phone: string;
    address?: Record<string, unknown>;
  };
}

// ── Appointments ───────────────────────────────────────────────

export interface TechAppointment {
  _id: string;
  title: string;
  start: string;
  end: string;
  startDateTime: string;
  endDateTime: string;
  status: string;
  color?: string;
  customer?: TechJobCustomer;
  vehicle?: { name: string; vehicleId?: string };
  techs: Array<{ techId: string; techName?: string }>;
  notes?: string;
  estimate?: { estimateId: string | null; code: string | null };
  address?: { fullAddress?: string; city?: string; state?: string };
}
