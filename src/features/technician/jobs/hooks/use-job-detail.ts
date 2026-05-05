"use client";

import type {
  TechJobDetail,
  TechJobServiceWriter,
  TechListEmployee,
} from "../../types";

const MOCK_JOB_DETAIL: TechJobDetail = {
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
    vehicleId: {
      _id: "v-1",
      name: "2021 Toyota Camry LE",
      year: 2021,
      make: "Toyota",
      model: "Camry",
      VIN: "4T1G11AK5MU123456",
      trim: "LE",
      engine: "2.5L I4",
      licensePlateNo: "ABC 1234",
      ODM: [{ reading: 32150, readingDate: new Date().toISOString(), mileageMeasuringUnit: "miles" }],
    },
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
      serviceTotal: { part: 45, labor: 35, tire: 0, other: 0, sublet: 0, hazmatFee: 2, total: 82, netTotal: 82 },
      notes: "Customer requested Mobil 1 0W-20",
      includeInInvoice: true,
      billableHours: 0.5,
      workedHours: 0.3,
      authorized: true,
      status: "inprogress",
      saleStatus: "sold",
      serviceType: "maintenance",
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
      items: [
        {
          itemId: "li-1",
          type: "part",
          title: "Mobil 1 0W-20 Full Synthetic (5 Qt)",
          description: "Full synthetic motor oil",
          price: 38.99,
          cost: 22.50,
          count: 1,
          subTotal: 38.99,
          stocked: true,
          isTaxable: true,
          tags: [],
          createdAt: new Date().toISOString(),
        },
        {
          itemId: "li-2",
          type: "part",
          title: "Oil Filter",
          description: "OEM replacement oil filter",
          price: 8.99,
          cost: 4.20,
          count: 1,
          subTotal: 8.99,
          stocked: true,
          isTaxable: true,
          tags: [],
          createdAt: new Date().toISOString(),
        },
        {
          itemId: "li-3",
          type: "labor",
          title: "Oil Change Labor",
          description: "",
          price: 35,
          cost: 0,
          count: 1,
          subTotal: 35,
          stocked: false,
          isTaxable: false,
          tags: [],
          createdAt: new Date().toISOString(),
        },
      ],
    },
    {
      _id: "svc-2",
      title: "Tire Rotation",
      serviceId: "svc-2",
      serviceTotal: { part: 0, labor: 25, tire: 0, other: 0, sublet: 0, hazmatFee: 0, total: 25, netTotal: 25 },
      notes: "",
      includeInInvoice: true,
      billableHours: 0.3,
      workedHours: 0,
      authorized: true,
      status: "new",
      saleStatus: "sold",
      serviceType: "maintenance",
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
      items: [
        {
          itemId: "li-4",
          type: "labor",
          title: "Tire Rotation Labor",
          description: "",
          price: 25,
          cost: 0,
          count: 1,
          subTotal: 25,
          stocked: false,
          isTaxable: false,
          tags: [],
          createdAt: new Date().toISOString(),
        },
      ],
    },
  ],
  concern: [],
  isFinalized: false,
  createdAt: new Date(Date.now() - 86400_000).toISOString(),
  dateForSort: new Date(Date.now() - 86400_000).toISOString(),
  serviceWriter: { serviceWriterId: "sw-1", name: "Alex Torres" },
};

const MOCK_SERVICE_WRITER: TechJobServiceWriter = {
  serviceWriterId: "sw-1",
  name: "Alex Torres",
};

const MOCK_CONCERNS = [
  { _id: "concern-1", notes: "Customer heard rattling from front end" },
];

const MOCK_TECH_LIST: TechListEmployee[] = [
  {
    _id: "mock-tech-1",
    firstName: "Mike",
    lastName: "Johnson",
    initials: "MJ",
    role: "technician",
    clockedIn: true,
    isInActive: false,
    isWorkAsTechEnabled: true,
    rate: 35,
    flatRate: 0,
    registrationNumber: "T-001",
  },
  {
    _id: "mock-tech-2",
    firstName: "Carlos",
    lastName: "Rivera",
    initials: "CR",
    role: "technician",
    clockedIn: true,
    isInActive: false,
    isWorkAsTechEnabled: true,
    rate: 40,
    flatRate: 0,
    registrationNumber: "T-002",
  },
];

export function useJobDetail(_estimateId: string | undefined) {
  return {
    data: MOCK_JOB_DETAIL,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_JOB_DETAIL }),
  };
}

export function useServiceWriter(_estimateId: string | undefined) {
  return {
    data: MOCK_SERVICE_WRITER,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_SERVICE_WRITER }),
  };
}

export function useOrderConcerns(_orderId: string | undefined) {
  return {
    data: MOCK_CONCERNS,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_CONCERNS }),
  };
}

export function useActiveTechList() {
  return {
    data: MOCK_TECH_LIST,
    isLoading: false,
    isError: false,
    error: null,
    isFetching: false,
    refetch: async () => ({ data: MOCK_TECH_LIST }),
  };
}
