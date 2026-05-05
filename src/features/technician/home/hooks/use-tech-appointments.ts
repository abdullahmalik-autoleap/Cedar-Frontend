"use client";

import type { TechAppointment } from "../../types";

const MOCK_APPOINTMENTS: TechAppointment[] = [
  {
    _id: "appt-1",
    title: "Oil Change & Tire Rotation",
    start: new Date().toISOString(),
    end: new Date(Date.now() + 3600_000).toISOString(),
    startDateTime: new Date().toISOString(),
    endDateTime: new Date(Date.now() + 3600_000).toISOString(),
    status: "confirmed",
    customer: {
      customerId: "cust-1",
      fullName: "Sarah Williams",
      displayName: "Sarah Williams",
      isFleetCustomer: false,
      companyName: "",
      email: "sarah@example.com",
      phone: "555-0201",
      notes: "",
      isEmail: true,
      isSMS: true,
      taxExempt: false,
      tags: [],
    },
    vehicle: { name: "2021 Toyota Camry", vehicleId: "v-1" },
    techs: [{ techId: "mock-tech-1", techName: "Mike Johnson" }],
    notes: "Customer requested synthetic oil",
  },
  {
    _id: "appt-2",
    title: "Brake Inspection",
    start: new Date(Date.now() + 7200_000).toISOString(),
    end: new Date(Date.now() + 10800_000).toISOString(),
    startDateTime: new Date(Date.now() + 7200_000).toISOString(),
    endDateTime: new Date(Date.now() + 10800_000).toISOString(),
    status: "scheduled",
    customer: {
      customerId: "cust-2",
      fullName: "James Rodriguez",
      displayName: "James Rodriguez",
      isFleetCustomer: false,
      companyName: "",
      email: "james.r@example.com",
      phone: "555-0302",
      notes: "",
      isEmail: true,
      isSMS: false,
      taxExempt: false,
      tags: [],
    },
    vehicle: { name: "2019 Honda Accord", vehicleId: "v-2" },
    techs: [{ techId: "mock-tech-1", techName: "Mike Johnson" }],
  },
];

const MOCK_CONCERNS = [
  { _id: "concern-1", notes: "Squeaking noise when braking" },
];

export function useTechAppointments(_techId: string | undefined) {
  return {
    data: MOCK_APPOINTMENTS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_APPOINTMENTS }),
  };
}

export function useAppointmentConcerns(_apptId: string | undefined) {
  return {
    data: MOCK_CONCERNS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_CONCERNS }),
  };
}
