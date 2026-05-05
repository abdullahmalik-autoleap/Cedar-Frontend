/**
 * Calendar feature: shop schedule, appointments, and online booking requests.
 * Public API — import from `@/features/calendar` only; do not reach into internal paths from other features.
 */
export { CalendarScreen } from "./components/calendar-screen";
export {
  toAppointmentLaneViewModel,
  type AppointmentLaneViewModel,
} from "./models/appointment-lane-view-model";
