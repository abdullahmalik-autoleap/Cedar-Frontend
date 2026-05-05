"use client";

import type { TechEmployee } from "../../types";

const MOCK_EMPLOYEE: TechEmployee = {
  _id: "mock-tech-1",
  firstName: "Mike",
  lastName: "Johnson",
  email: "mike.j@shop.com",
  phone: "555-0101",
  role: "technician",
  initials: "MJ",
  rate: 35,
  flatRate: 0,
  clockedIn: true,
  isInActive: false,
  isWorkAsTechEnabled: true,
  isDemo: false,
  selected: true,
  registrationNumber: "T-001",
  partnerId: "partner-1",
  hasMultiLocationAccess: false,
  hasAudibleNotifications: true,
  preferredLanguage: "en",
  privileges: [],
};

export function useTechIdentity() {
  return {
    techId: "mock-tech-1",
    employee: MOCK_EMPLOYEE,
    isLoading: false,
    isTechEnabled: true,
  };
}
