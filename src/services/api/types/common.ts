export interface Customer {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  companyName?: string;
  address?: CustomerAddress;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerAddress {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface CustomerVehicleDetail {
  _id: string;
  year?: string;
  make?: string;
  model?: string;
  trim?: string;
  vin?: string;
  licensePlate?: string;
  mileage?: number;
  color?: string;
  engineSize?: string;
  transmission?: string;
  customerId?: string;
}

export interface CustomerDetail extends Customer {
  vehicles?: CustomerVehicleDetail[];
  contacts?: CustomerContactRecord[];
  notes?: string;
  totalSpent?: number;
  lastVisit?: string;
}

export interface CustomerContactRecord {
  _id: string;
  type: string;
  value: string;
  label?: string;
  isPrimary?: boolean;
}

export interface CustomerContactInfoEntry {
  type: string;
  value: string;
  label?: string;
}

export interface CustomerContactsUpdatePayload {
  contacts: CustomerContactUpdateEntry[];
}

export interface CustomerContactUpdateEntry {
  _id?: string;
  type: string;
  value: string;
  label?: string;
  isPrimary?: boolean;
}

export interface CustomerCreateTagSelection {
  _id: string;
  name: string;
}

export interface CustomerUpdateBody {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  companyName?: string;
  address?: CustomerAddress;
  tags?: CustomerUpdateTagEntry[];
}

export interface CustomerUpdateTagEntry {
  _id: string;
  name: string;
}

export interface CustomerAddressDetailsResult {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  lat?: number;
  lng?: number;
}

export interface CustomerAppointmentListItem {
  _id: string;
  title: string;
  date: string;
  status: string;
  techName?: string;
}

export type CustomerListSortField = "firstName" | "lastName" | "createdAt" | "lastVisit" | "totalSpent";

export interface CreateCustomerPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  companyName?: string;
  address?: CustomerAddress;
  tags?: string[];
}

export interface CreateCustomerResponse {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
}

export interface CustomerEstimate {
  _id: string;
  estimateNumber: string;
  date: string;
  totalAmount: number;
  status: string;
  services: EstimateServiceLine[];
}

export interface EstimateServiceLine {
  _id: string;
  name: string;
  amount: number;
  type: string;
}

export interface CreditMemoListResponse {
  records: CreditMemoRecord[];
  total: number;
}

export interface CreditMemoRecord {
  _id: string;
  memoNumber: string;
  amount: number;
  date: string;
  reason?: string;
  orderId?: string;
  customerId?: string;
}

export interface MfcSearchResult {
  _id: string;
  name: string;
  address?: string;
  phone?: string;
  matchScore?: number;
}
