"use client";

import type { TechJobListResponse, PriorityTag } from "../../types";

const MOCK_JOBS: TechJobListResponse = {
  records: [
    {
      _id: "est-001",
      code: "RO-1042",
      title: "RO-1042",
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
      vehicle: {
        vehicleId: "v-1",
        name: "2021 Toyota Camry LE",
      },
      vehicleYear: 2021,
      priority: { priorityId: "p-1", name: "Normal", color: "#4CAF50", order: 1 },
      workFlowStatus: { name: "In Progress", statusId: "wf-2" },
      services: [
        {
          _id: "svc-1",
          title: "Full Synthetic Oil Change",
          serviceId: "svc-1",
          status: "inprogress",
          tech: {
            name: "Mike Johnson",
            initials: "MJ",
            registrationNumber: "T-001",
            techId: "mock-tech-1",
            associatedAt: new Date().toISOString(),
            role: "primary",
            workStatus: "inprogress",
          },
          isOfficeFlag: false,
          isTechFlag: false,
        },
        {
          _id: "svc-2",
          title: "Tire Rotation",
          serviceId: "svc-2",
          status: "new",
          tech: {
            name: "Mike Johnson",
            initials: "MJ",
            registrationNumber: "T-001",
            techId: "mock-tech-1",
            associatedAt: new Date().toISOString(),
            role: "primary",
            workStatus: "new",
          },
          isOfficeFlag: false,
          isTechFlag: false,
        },
      ],
      isFinalized: false,
      createdAt: new Date(Date.now() - 86400_000).toISOString(),
      dateForSort: new Date(Date.now() - 86400_000).toISOString(),
      partsStatus: "ordered",
      estimatedHours: 1.5,
    },
    {
      _id: "est-002",
      code: "RO-1043",
      title: "RO-1043",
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
      vehicle: {
        vehicleId: "v-2",
        name: "2019 Honda Accord Sport",
      },
      vehicleYear: 2019,
      priority: { priorityId: "p-2", name: "High", color: "#FF9800", order: 2 },
      workFlowStatus: { name: "Waiting on Parts", statusId: "wf-3" },
      services: [
        {
          _id: "svc-3",
          title: "Front Brake Pad Replacement",
          serviceId: "svc-3",
          status: "new",
          tech: {
            name: "Mike Johnson",
            initials: "MJ",
            registrationNumber: "T-001",
            techId: "mock-tech-1",
            associatedAt: new Date().toISOString(),
            role: "primary",
            workStatus: "new",
          },
          isOfficeFlag: true,
          isTechFlag: false,
        },
        {
          _id: "svc-4",
          title: "Brake Rotor Resurfacing",
          serviceId: "svc-4",
          status: "new",
          tech: null,
          isOfficeFlag: false,
          isTechFlag: false,
        },
      ],
      isFinalized: false,
      createdAt: new Date(Date.now() - 172800_000).toISOString(),
      dateForSort: new Date(Date.now() - 172800_000).toISOString(),
      estimatedHours: 2.5,
    },
    {
      _id: "est-003",
      code: "RO-1044",
      title: "RO-1044",
      customer: {
        customerId: "cust-3",
        fullName: "Emily Chen",
        displayName: "Emily Chen",
        isFleetCustomer: false,
        companyName: "",
        email: "emily.c@example.com",
        phone: "555-0403",
        notes: "",
        isEmail: true,
        isSMS: true,
        taxExempt: false,
        tags: [],
      },
      vehicle: {
        vehicleId: "v-3",
        name: "2022 Ford F-150 XLT",
      },
      vehicleYear: 2022,
      priority: { priorityId: "p-1", name: "Normal", color: "#4CAF50", order: 1 },
      workFlowStatus: { name: "New", statusId: "wf-1" },
      services: [
        {
          _id: "svc-5",
          title: "A/C System Diagnostic",
          serviceId: "svc-5",
          status: "new",
          tech: {
            name: "Mike Johnson",
            initials: "MJ",
            registrationNumber: "T-001",
            techId: "mock-tech-1",
            associatedAt: new Date().toISOString(),
            role: "primary",
            workStatus: "new",
          },
          isOfficeFlag: false,
          isTechFlag: false,
        },
      ],
      isFinalized: false,
      createdAt: new Date().toISOString(),
      dateForSort: new Date().toISOString(),
      estimatedHours: 1.0,
    },
  ],
  metaData: { totalRecords: 3, page: 1, limit: 20 },
};

const MOCK_PRIORITY_TAGS: PriorityTag[] = [
  { _id: "p-1", type: "priority", name: "Normal", order: 1, color: "#4CAF50" },
  { _id: "p-2", type: "priority", name: "High", order: 2, color: "#FF9800" },
  { _id: "p-3", type: "priority", name: "Urgent", order: 3, color: "#F44336" },
];

export function useTechJobs(
  _tab: "assigned" | "completed",
  _page: number,
  _limit: number = 20
) {
  return {
    data: MOCK_JOBS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_JOBS }),
  };
}

export function usePriorityTags() {
  return {
    data: MOCK_PRIORITY_TAGS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_PRIORITY_TAGS }),
  };
}
