/**
 * Calendar feature types.
 *
 * These types were previously imported from `@/services/api/types` (calendar + common + customers).
 * They are inlined here after the services layer was removed, preserving the exact shapes
 * that the calendar UI components depend on.
 */

// ── Common ────────────────────────────────────────────

export interface Vehicle {
  vehicleId?: string;
  name: string;
  year?: string;
  VIN?: string;
  model?: string;
  make?: string;
  engine?: string;
  licensePlateNo?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ── Calendar ──────────────────────────────────────────

export interface Tech {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  initials: string;
  rate: number;
  flatRate: number;
  clockedIn: boolean;
  isInActive: boolean;
  isWorkAsTechEnabled: boolean;
  selected: boolean;
  registrationNumber: string;
}

export interface TechFilter {
  techId: string;
  isTechSelected: boolean;
  _id: string;
}

export interface CalendarSettings {
  day: string;
  isOpened: boolean;
  startHour: string;
  endHour: string;
  _id: string;
}

export interface AppointmentColor {
  label: string;
  value: string;
  _id: string;
}

export interface AppointmentColorMutationBody {
  label: string;
  value: string;
}

export interface CompanySettings {
  _id: string;
  appsettings: {
    caledarsettings: CalendarSettings[];
    appointmentColors: AppointmentColor[];
    allowNonWorkingHrsAppt: boolean;
    [key: string]: unknown;
  };
}

export interface CalendarState {
  data: {
    filters: {
      tech: TechFilter[];
    };
    showApptReq: string[];
  };
  company: CompanySettings;
  techs: Tech[];
  timezones: string[];
}

export interface AppointmentCustomer {
  customerId: string;
  fullName: string;
  displayName: string;
  isFleetCustomer: boolean;
  isMFCustomer: boolean;
  fleetNumber: string;
  companyName: string;
  email: string;
  phone: string;
  phone2?: string;
  notes?: string;
  address?: {
    addLine1: string;
    addLine2: string;
    city: string;
    state: string;
    stateCode: string;
    zip: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface RequestCustomer {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  communicationPreference?: string;
  zipCode?: string;
}

export interface ServiceCategory {
  name: string;
  nameFR?: string;
  isHidden: boolean;
  services: { name: string; details: string }[];
}

export interface AppointmentTech {
  techId: string;
  techName?: string;
}

export interface Appointment {
  _id: string;
  title: string;
  companyId: string;
  shopId: string;
  description?: string;
  color: string;
  start: string;
  end: string;
  startDateTime: string;
  endDateTime: string;
  customer: AppointmentCustomer;
  vehicle?: Vehicle;
  status: string;
  techs: AppointmentTech[];
  apptType?: string;
  serviceCategories?: ServiceCategory[];
  estimate?: {
    estimateId: string | null;
    title: string | null;
    code: string | null;
  };
  notes?: string;
  source?: string;
  isConfirmationOn?: boolean;
  isReminderOn?: boolean;
  isSMS?: boolean;
  isEmail?: boolean;
  manualConfirm?: boolean;
  searchTerm?: string;
  createdAt: string;
  updatedAt?: string;
  isInActive: boolean;
  type: string;
}

export interface AppointmentRequest {
  _id: string;
  code: string;
  companyId: string;
  shopId: string;
  dropOffOption?: string;
  description: string;
  color: string;
  start: string;
  end: string;
  startDateTime: string;
  endDateTime: string;
  customer: RequestCustomer;
  vehicle?: Vehicle;
  serviceCategories?: ServiceCategory[];
  status: string;
  createdAt: string;
  updatedAt?: string;
  isInActive: boolean;
  type: string;
  language?: string;
  appointment?: {
    title: string;
    startDateTime: string;
    endDateTime: string;
    status: string;
    appointmentId: string;
  };
  declineReason?: string;
  cancellationText?: string;
  techs?: Array<{ techId: string }>;
}

export interface AppointmentRequestGroup {
  _id: { date: string };
  records: AppointmentRequest[];
}

export interface AppointmentRequestResponse {
  records: AppointmentRequestGroup[];
  metaData: {
    totalRecords: number;
    page: number | null;
    limit: number;
  };
}

export interface AppointmentsDateResponse {
  appointments: Appointment[];
  appointmentRequests: AppointmentRequest[];
}

export interface AppointmentInitTechnician {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  selected?: boolean;
  shopId?: string;
  companyId?: string;
  isInActive?: boolean;
  [key: string]: unknown;
}

export interface AppointmentTemplateEntry {
  _id?: string;
  type?: string;
  name?: string;
  subject?: string;
  contents?: string;
  footer?: string;
  smsFooter?: string;
  language?: string;
  isInActive?: boolean;
  [key: string]: unknown;
}

export interface AppointmentCreateInitResponse {
  appointmentColorTags: AppointmentColor[];
  company: CompanySettings & { name?: string };
  qboTaxExemptReasons?: unknown[];
  serverTime: number;
  technicians: AppointmentInitTechnician[];
  templates: AppointmentTemplateEntry[];
  timezones: Record<string, unknown> | string[];
}

export interface AppointmentCreateRecipient {
  type: string;
  value: string;
  recipientId: string;
  isMarketingNotifEnabled?: boolean;
  isOperationalNotifEnabled?: boolean;
}

export interface AppointmentCreateReminderRule {
  key?: string;
  frequency?: number;
  isActive?: boolean;
  [key: string]: unknown;
}

export interface AppointmentCreateCustomerPayload {
  customerId: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  phone2?: string;
  notes?: string;
  displayName: string;
  companyName?: string;
  isFleetCustomer: boolean;
  email?: string;
  preferredLanguage?: string;
}

export interface AppointmentCreateVehiclePayload {
  vehicleId: string;
  make?: string;
  model?: string;
  year?: number | string;
  vehicle?: string;
  name: string;
}

export interface AppointmentCreateEstimateRef {
  estimateId?: string | null;
  title?: string | null;
  code?: string | null;
  isTireScheduleForReturn?: boolean;
  estimateBy?: string;
  createdAt?: string;
}

export interface AppointmentConcernCreateItem {
  notes: string;
  index: number;
  concernType: string;
  expanded: boolean;
  lastUpdatedAt: string;
  concernCreatedFrom: string;
  apptId: string;
}

export type AppointmentConcernCreateBody = AppointmentConcernCreateItem[];

export interface AppointmentCreatePayload {
  isForcedTechSchedule: boolean;
  title: string;
  color: string;
  confirmationSubject: string;
  confirmationText: string;
  cancellationText: string;
  manualConfirmationText: string;
  reminderSubject: string;
  reminderText: string;
  notes: string;
  reminders: AppointmentCreateReminderRule[];
  estimate?: AppointmentCreateEstimateRef | null;
  techs: Array<{ techId: string; name: string }>;
  start: string;
  end: string;
  startDateTime: string;
  endDateTime: string;
  isSMS: boolean;
  isEmail: boolean;
  customer: AppointmentCreateCustomerPayload;
  vehicle: AppointmentCreateVehiclePayload;
  isConfirmationOn: boolean;
  isReminderOn: boolean;
  browserSessionId: number;
  status: string;
  manualConfirm: boolean;
  confirmationRecipients: AppointmentCreateRecipient[];
  reminderRecipients: AppointmentCreateRecipient[];
  appointmentRequests?: {
    code: string;
    appointmentRequestId: string;
  };
  languageChangeLogs: unknown[];
  debuggingLogs: unknown[];
}

export interface AppointmentRequestUpdateQueryParams {
  isEmail?: boolean;
  isSms?: boolean;
  isDeclined?: boolean;
  isSendMsg?: boolean;
}

export interface AppointmentRequestUpdateBody extends AppointmentRequest {}

export interface DeclineTemplate {
  _id: string;
  name: string;
  type: string;
  subject: string;
  contents: string;
  footer: string;
  smsFooter: string;
  language: string;
}

export type CalendarView = "day" | "week" | "month";

// ── Customer types (used by appointment create slideover) ─────────

export interface Customer {
  _id: string;
  firstName?: string;
  fullName: string;
  isActive: boolean;
  phone?: string;
  email?: string;
  isFleetCustomer?: boolean;
  companyName?: string;
  preferredLanguage?: string;
  contactId?: string;
  [key: string]: unknown;
}

export interface CustomerListResponse {
  companyName: string;
  records: Customer[];
  totalCount: number;
}

export interface CustomerVehicleDetail {
  _id: string;
  name?: string;
  vehicleName?: string;
  year?: number | string;
  make?: string;
  model?: string;
  VIN?: string;
  engine?: string;
  transmission?: string;
  licensePlateNo?: string;
  color?: string;
  driveType?: string;
  notes?: string;
  isActive?: boolean;
  registrationState?: string;
  registrationStateCode?: string;
  tags?: Array<{ _id: string; name: string; color: string }>;
  ODM?: Array<{ reading?: number; readingDate?: string; mileageMeasuringUnit?: string }>;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface CustomerVehiclesPaginationResponse {
  vehicles: CustomerVehicleDetail[];
  totalRecords: number;
  [key: string]: unknown;
}

export type CreateCustomerResponse = Customer & {
  lastName?: string;
  phone2?: string;
  notes?: string;
  [key: string]: unknown;
};

export interface CreateVehicleResponse {
  _id: string;
  vehicleName?: string;
  name?: string;
  year?: number | string;
  make?: string;
  model?: string;
  VIN?: string;
  licensePlateNo?: string;
  registrationState?: string;
  registrationStateCode?: string;
  engine?: string;
  transmission?: string;
  driveType?: string;
  color?: string;
  ODM?: Array<{ reading?: number; readingDate?: string; mileageMeasuringUnit?: string }>;
  tags?: Array<{ _id: string; name: string; color: string }>;
  notes?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface CustomerContactRecord {
  _id: string;
  contactEntityType?: string;
  contactEntityId?: string;
  contactInfo?: Array<{
    _id?: string;
    contactType?: string;
    contactSource?: string;
    label?: string;
    value?: string;
    isActive?: boolean;
    isPrimary?: boolean;
    isMarketingNotifEnabled?: boolean;
    isOperationalNotifEnabled?: boolean;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}
