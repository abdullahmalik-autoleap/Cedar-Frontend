/**
 * Technician Mode — feature module.
 *
 * This barrel re-exports from sub-module barrels so that existing
 * `import { … } from "@/features/technician"` statements continue
 * to resolve without changes.
 */

// ── Shell ──────────────────────────────────────────────
export { TechShell, TechSidebar, TechBottomNav, ModeSwitcher, PendingStartBanner } from "./shell";

// ── Jobs ───────────────────────────────────────────────
export {
  JobList,
  JobCard,
  JobDetail,
  ActiveJobCard,
  PausedJobCard,
  PausedJobsSection,
  WorkInProgressSection,
  TechJobsSnapshot,
  ServiceCard,
  ServiceTimer,
  ServiceDetailPage,
} from "./jobs";

// ── Inspections ────────────────────────────────────────
export {
  InspectionForm,
  InspectionCategorySection,
  InspectionItemCard,
  InspectionItemDetail,
  InspectionMileageStatus,
  InspectionVehicleOverview,
  InspectionColor,
  toInspectionItemViewModel,
  toInspectionWorkflowState,
} from "./inspections";
export type { InspectionItemViewModel } from "./inspections";
export type { InspectionWorkflowState } from "./inspections";

// ── Notifications ──────────────────────────────────────
export { NotificationBadge, NotificationFeed, RecentNotifications } from "./notifications";

// ── Tire Storage ───────────────────────────────────────
export {
  TireStorageStoreForm,
  TireStorageReturnView,
  TireSizePicker,
  TireStorageLocationPicker,
  TireDetailCard,
  TIRE_POSITIONS,
  SEASONALITY_OPTIONS,
  RIM_TYPES,
} from "./tire-storage";

// ── Vehicle ────────────────────────────────────────────
export { VehicleDetailPage, VehicleInfo, VehicleFluidsCard } from "./vehicle";

// ── Clock ──────────────────────────────────────────────
export { ClockWidget, ShiftCard } from "./clock";

// ── Earnings ───────────────────────────────────────────
export { TechEarningsScreen, TechTimesheetScreen, CommissionTable, WeeklyHoursChart } from "./earnings";

// ── Home ───────────────────────────────────────────────
export { TechHomeScreen, TodayPulse, TodayAppointments, AppointmentList, TechAppointmentsScreen } from "./home";

// ── Account ────────────────────────────────────────────
export { TechAccountScreen, TechMessagesScreen } from "./account";

// ── Types (re-export key public types from the root barrel) ──
export type {
  TechEmployee,
  TechJobListRecord,
  TechJobDetail,
  TechJobService,
  InspectionDetail,
  InspectionCategory,
  InspectionItem,
  CustomerConcern,
  TechAppointment,
  TechNotification,
  UnreadAlert,
  VehicleDetail,
  VehicleFluidsResponse,
  CommissionResponse,
  TireStorageItem,
  TireStorageItemTire,
} from "./types";
