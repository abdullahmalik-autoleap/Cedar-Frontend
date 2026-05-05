export interface Appointment {
  _id: string;
  title: string;
  startDate: string;
  endDate: string;
  techId?: string;
  customerId?: string;
  vehicleId?: string;
  status?: string;
  notes?: string;
  color?: string;
  duration?: number;
  concerns?: string[];
}
