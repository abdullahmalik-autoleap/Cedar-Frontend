"use client";

import { useState } from "react";

import type {
  CustomerDetail,
  CustomerContactRecord,
  CustomerVehicleDetail,
  CustomerEstimate,
  CreditMemoListResponse,
  CustomerAppointmentListItem,
} from "../types";

export type CustomerDetailTabId = "overview" | "vehicles" | "history" | "appointments";

const MOCK_CUSTOMER: CustomerDetail = {
  _id: "cust-001",
  fullName: "John Smith",
  fullNameQBO: "John Smith",
  firstName: "John",
  lastName: "Smith",
  companyName: "",
  email: "john.smith@email.com",
  phone: "5551234567",
  isActive: true,
  isFleetCustomer: false,
  chargeAccountEnable: true,
  taxExempt: false,
  notes: "Preferred customer — always does full synthetic oil changes.",
  contactOnEmail: true,
  contactOnPhone: true,
  preferredLanguage: "EN",
  totalSales: 4250.0,
  outstandingBalance: 150.0,
  roCount: 8,
  creditAmount: 0,
  address: {
    addLine1: "123 Main Street",
    addLine2: "Suite 4",
    city: "Springfield",
    state: "Illinois",
    stateCode: "IL",
    zip: "62704",
    country: "United States",
  },
  businessAddress: {
    country: "United States",
  },
  tags: [{ _id: "tag-1", name: "VIP", color: "#10B981" }],
};

const MOCK_CONTACTS: CustomerContactRecord = {
  _id: "contacts-001",
  contactInfo: [
    {
      _id: "ci-1",
      contactType: "email",
      contactSource: "",
      value: "john.smith@email.com",
      isPrimary: true,
      isActive: true,
      isMarketingNotifEnabled: true,
      isOperationalNotifEnabled: true,
    },
    {
      _id: "ci-2",
      contactType: "mobile",
      contactSource: "",
      value: "5551234567",
      label: "Cell",
      isPrimary: true,
      isActive: true,
      isMarketingNotifEnabled: true,
      isOperationalNotifEnabled: true,
    },
  ],
};

const MOCK_VEHICLES: CustomerVehicleDetail[] = [
  {
    _id: "veh-001",
    year: "2020",
    make: "Toyota",
    model: "Camry",
    vin: "4T1B11HK5LU123456",
    licensePlate: "ABC-1234",
    mileage: 45200,
    color: "Silver",
    isActive: true,
    customerId: "cust-001",
    createdAt: "2024-03-15T10:00:00Z",
  },
  {
    _id: "veh-002",
    year: "2018",
    make: "Ford",
    model: "F-150",
    vin: "1FTEW1EP5JFA98765",
    licensePlate: "XYZ-5678",
    mileage: 78500,
    color: "Blue",
    isActive: true,
    customerId: "cust-001",
    createdAt: "2024-06-20T14:00:00Z",
  },
];

const MOCK_ESTIMATES: CustomerEstimate[] = [
  {
    _id: "est-001",
    estimateNumber: "EST-2025-042",
    status: "approved",
    createdAt: "2025-04-18T09:00:00Z",
    totalAmount: 487.5,
    vehicleInfo: { year: "2020", make: "Toyota", model: "Camry" },
    services: [
      { _id: "svc-1", name: "Oil Change", quantity: 1, unitPrice: 89.99, totalPrice: 89.99 },
      { _id: "svc-2", name: "Brake Pad Replacement", quantity: 1, unitPrice: 350.0, totalPrice: 350.0 },
    ],
  },
  {
    _id: "est-002",
    estimateNumber: "EST-2025-038",
    status: "completed",
    createdAt: "2025-03-05T11:30:00Z",
    totalAmount: 245.0,
    vehicleInfo: { year: "2018", make: "Ford", model: "F-150" },
    services: [
      { _id: "svc-3", name: "Tire Rotation", quantity: 1, unitPrice: 45.0, totalPrice: 45.0 },
      { _id: "svc-4", name: "Alignment", quantity: 1, unitPrice: 200.0, totalPrice: 200.0 },
    ],
  },
];

const MOCK_CREDIT_MEMOS: CreditMemoListResponse = {
  data: [
    { _id: "cm-001", creditMemoNumber: "CM-2025-003", amount: 50.0, createdAt: "2025-02-10T12:00:00Z", reason: "Service discount" },
  ],
  totalCount: 1,
};

const MOCK_APPOINTMENTS: CustomerAppointmentListItem[] = [
  {
    _id: "apt-001",
    appointmentDate: "2025-05-10T09:00:00Z",
    status: "scheduled",
    vehicleInfo: { year: "2020", make: "Toyota", model: "Camry" },
    services: ["Oil Change", "Tire Rotation"],
  },
  {
    _id: "apt-002",
    appointmentDate: "2025-04-20T14:00:00Z",
    status: "completed",
    vehicleInfo: { year: "2018", make: "Ford", model: "F-150" },
    services: ["Brake Inspection"],
  },
];

export function useCustomerDetail(
  _customerId: string,
  _activeTab: CustomerDetailTabId,
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  locationLoading: boolean
) {
  const [, setRefreshToggle] = useState(false);

  const ready = !locationLoading;

  return {
    customer: MOCK_CUSTOMER,
    contacts: MOCK_CONTACTS,
    vehicleTotal: MOCK_VEHICLES.length,
    deferredCount: 3,
    mainLoading: false,
    mainError: null,
    refetchMain: () => {
      setRefreshToggle((v) => !v);
      return Promise.resolve();
    },
    vehicles: MOCK_VEHICLES,
    vehiclesLoading: false,
    vehiclesError: null,
    refetchVehicles: () => Promise.resolve(),
    estimates: MOCK_ESTIMATES,
    creditMemos: MOCK_CREDIT_MEMOS,
    historyLoading: false,
    historyError: null,
    refetchHistory: () => Promise.resolve(),
    appointments: MOCK_APPOINTMENTS,
    appointmentsLoading: false,
    appointmentsError: null,
    refetchAppointments: () => Promise.resolve(),
    ready,
  };
}
