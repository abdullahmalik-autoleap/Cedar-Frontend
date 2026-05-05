export interface Tech {
  _id: string;
  name: string;
  avatar?: string;
  color?: string;
  isActive?: boolean;
  role?: string;
}

export type CalendarView = "day" | "week" | "month";

export interface CalendarSettings {
  startHour: number;
  endHour: number;
  slotDuration: number;
  defaultView: CalendarView;
  workDays: number[];
  showWeekends: boolean;
}

export interface AppointmentRequest {
  _id: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  vehicleDescription?: string;
  requestedDate?: string;
  notes?: string;
  concerns?: string[];
  status: string;
  source?: string;
  createdAt?: string;
}

export interface AppointmentRequestUpdateBody {
  status?: string;
  techId?: string;
  scheduledDate?: string;
  notes?: string;
}

export interface AppointmentCreateInitResponse {
  techs: Tech[];
  calendarSettings: CalendarSettings;
  colors: AppointmentColor[];
  defaultDuration: number;
}

export interface AppointmentColor {
  _id: string;
  name: string;
  hex: string;
}

export interface AppointmentCreateReminderRule {
  _id: string;
  type: string;
  channel: string;
  offsetMinutes: number;
  template?: string;
}

export interface AppointmentConcernCreateBody {
  name: string;
  type: string;
  notes?: string;
}

export interface AppointmentCreateMessageTemplate {
  _id: string;
  name: string;
  body: string;
  channel: string;
}
