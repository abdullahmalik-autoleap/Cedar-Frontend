import type {
  Appointment,
  CommandCenterPulse,
  StageCount,
  TeamRosterGroups,
  Tech,
  VehiclesInShopColumn,
  VehiclesInShopViewModel,
  WorkboardOrderCard,
} from "../types";

// ── Mock Orders ─────────────────────────────────────────────────────────────

const MOCK_ORDERS: WorkboardOrderCard[] = [
  {
    orderId: "order-001",
    code: "1042",
    orderStatus: "in-progress",
    totalServices: 4,
    completedServices: 2,
    techRequestServices: 1,
    officeRequestServices: 0,
    itemOrdered: 3,
    itemDelivered: 2,
    vehicle: { name: "2021 Toyota Camry", imgUrl: "" },
    customer: { displayName: "John Smith", customerId: "cust-001" },
    services: [
      { _id: "svc-001", title: "Oil Change", authorized: true, tech: { name: "Mike R.", role: "primary", techId: "tech-001", initials: "MR", registrationNumber: "T100" } },
      { _id: "svc-002", title: "Brake Inspection", authorized: false },
      { _id: "svc-003", title: "Tire Rotation", authorized: true },
    ],
  },
  {
    orderId: "order-002",
    code: "1043",
    orderStatus: "in-progress",
    totalServices: 2,
    completedServices: 0,
    techRequestServices: 0,
    officeRequestServices: 1,
    itemOrdered: 0,
    itemDelivered: 0,
    isPaidPartial: true,
    vehicle: { name: "2019 Honda Civic" },
    customer: { displayName: "Sarah Johnson", customerId: "cust-002" },
    services: [
      { _id: "svc-004", title: "Engine Diagnostics", authorized: true },
      { _id: "svc-005", title: "Coolant Flush", authorized: false },
    ],
  },
  {
    orderId: "order-003",
    code: "1044",
    orderStatus: "waiting",
    totalServices: 3,
    completedServices: 3,
    techRequestServices: 0,
    officeRequestServices: 0,
    itemOrdered: 1,
    itemDelivered: 1,
    isPaidFull: true,
    vehicle: { name: "2022 Ford F-150" },
    customer: { displayName: "Bob Williams", customerId: "cust-003" },
    services: [
      { _id: "svc-006", title: "Transmission Service", authorized: true },
      { _id: "svc-007", title: "AC Recharge", authorized: true },
      { _id: "svc-008", title: "Alignment", authorized: true },
    ],
  },
  {
    orderId: "order-004",
    code: "1045",
    orderStatus: "estimate",
    totalServices: 1,
    completedServices: 0,
    techRequestServices: 0,
    officeRequestServices: 0,
    itemOrdered: 2,
    itemDelivered: 0,
    vehicle: { name: "2020 BMW X3" },
    customer: { displayName: "Emily Davis", customerId: "cust-004" },
    services: [
      { _id: "svc-009", title: "Suspension Repair", authorized: false },
    ],
  },
];

// ── Mock Columns ────────────────────────────────────────────────────────────

export const MOCK_COLUMNS: VehiclesInShopColumn[] = [
  {
    config: { _id: "col-estimate", name: "Estimate" },
    orders: [MOCK_ORDERS[3]!],
    totalCount: 1,
    techFlagCount: 0,
    officeFlagCount: 0,
  },
  {
    config: { _id: "col-in-progress", name: "In Progress" },
    orders: [MOCK_ORDERS[0]!, MOCK_ORDERS[1]!],
    totalCount: 2,
    techFlagCount: 1,
    officeFlagCount: 1,
  },
  {
    config: { _id: "col-completed", name: "Completed" },
    orders: [MOCK_ORDERS[2]!],
    totalCount: 1,
    techFlagCount: 0,
    officeFlagCount: 0,
  },
];

export const MOCK_STAGE_COUNTS: StageCount[] = MOCK_COLUMNS.map((col) => ({
  stageId: col.config._id,
  stageName: col.config.name,
  count: col.totalCount,
  techFlagCount: col.techFlagCount,
  officeFlagCount: col.officeFlagCount,
}));

export const MOCK_VEHICLES_DATA: VehiclesInShopViewModel = {
  rows: MOCK_COLUMNS.flatMap((c) => c.orders),
  stageCounts: MOCK_STAGE_COUNTS,
  columns: MOCK_COLUMNS,
};

// ── Mock Techs & Roster ─────────────────────────────────────────────────────

export const MOCK_TECHS: Tech[] = [
  { _id: "tech-001", firstName: "Mike", lastName: "Rodriguez", initials: "MR", registrationNumber: "T100", clockedIn: true },
  { _id: "tech-002", firstName: "James", lastName: "Lee", initials: "JL", registrationNumber: "T101", clockedIn: true },
  { _id: "tech-003", firstName: "Anna", lastName: "Kim", initials: "AK", registrationNumber: "T102", clockedIn: true },
  { _id: "tech-004", firstName: "David", lastName: "Chen", initials: "DC", registrationNumber: "T103", clockedIn: false },
];

export const MOCK_TEAM_ROSTER: TeamRosterGroups = {
  working: [
    {
      techId: "tech-001",
      fullName: "Mike Rodriguez",
      initials: "MR",
      registrationNumber: "T100",
      status: "working",
      activeOrderId: "order-001",
      activeVehicleLabel: "2021 Toyota Camry",
      activeServiceLabel: "Oil Change",
      isHelper: false,
    },
  ],
  available: [
    {
      techId: "tech-002",
      fullName: "James Lee",
      initials: "JL",
      registrationNumber: "T101",
      status: "available",
      activeOrderId: null,
      activeVehicleLabel: null,
      activeServiceLabel: null,
      isHelper: false,
    },
    {
      techId: "tech-003",
      fullName: "Anna Kim",
      initials: "AK",
      registrationNumber: "T102",
      status: "available",
      activeOrderId: null,
      activeVehicleLabel: null,
      activeServiceLabel: null,
      isHelper: false,
    },
  ],
  off: [
    {
      techId: "tech-004",
      fullName: "David Chen",
      initials: "DC",
      registrationNumber: "T103",
      status: "off",
      activeOrderId: null,
      activeVehicleLabel: null,
      activeServiceLabel: null,
      isHelper: false,
    },
  ],
};

// ── Mock Pulse KPIs ─────────────────────────────────────────────────────────

export const MOCK_PULSE: CommandCenterPulse = {
  revenue: { title: "Total Sales", value: 4850, valueUnit: "c" },
  carsServiced: { title: "Cars Serviced", value: 8, valueUnit: "n", perc: { value: 12 } },
  avgTicket: { title: "Average RO", value: 606, valueUnit: "c" },
  grossMarginPercent: 62.4,
};

export const MOCK_PRIOR_PULSE: CommandCenterPulse = {
  revenue: { title: "Total Sales", value: 4200, valueUnit: "c" },
  carsServiced: { title: "Cars Serviced", value: 7, valueUnit: "n", perc: { value: 10 } },
  avgTicket: { title: "Average RO", value: 560, valueUnit: "c" },
  grossMarginPercent: 58.1,
};

// ── Mock Appointments ───────────────────────────────────────────────────────

const today = new Date();
const makeTime = (hour: number, minute: number) => {
  const d = new Date(today);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    _id: "appt-001",
    title: "Oil Change",
    start: makeTime(9, 0),
    startDateTime: makeTime(9, 0),
    customer: { displayName: "Alice Brown" },
    vehicle: { name: "2020 Nissan Altima" },
    techs: [{ techId: "tech-001", techName: "Mike R." }],
  },
  {
    _id: "appt-002",
    title: "Brake Service",
    start: makeTime(10, 30),
    startDateTime: makeTime(10, 30),
    customer: { displayName: "Carlos Martinez" },
    vehicle: { name: "2018 Chevy Malibu" },
    techs: [{ techId: "tech-002", techName: "James L." }],
  },
  {
    _id: "appt-003",
    title: "Tire Replacement",
    start: makeTime(13, 0),
    startDateTime: makeTime(13, 0),
    customer: { displayName: "Diana Lee" },
    vehicle: { name: "2023 Hyundai Tucson" },
    techs: [],
  },
  {
    _id: "appt-004",
    title: "Check Engine Light",
    start: makeTime(15, 30),
    startDateTime: makeTime(15, 30),
    customer: { displayName: "Frank Wilson" },
    vehicle: { name: "2017 Ford Escape" },
    techs: [{ techId: "tech-003", techName: "Anna K." }],
  },
];
