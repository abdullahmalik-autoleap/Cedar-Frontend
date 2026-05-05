/**
 * Mock API functions — replacements for the deleted @/services/api/ endpoints.
 * Every function returns static data or resolves immediately.
 */

import type {
  CatalogItem,
  CatalogServiceRow,
  CompanyAppSettings,
  ConcernCatalogRecord,
  CreditMemoRecord,
  CustomerConcern,
  CustomerVehicleDetail,
  DeferredServiceRecord,
  EstimateInitResponse,
  EstimateOrderListRecord,
  GetRepairOrdersParams,
  PostOrderConcernBody,
  PostOrderConcernRecord,
  RepairOrderPaymentRecord,
  RepairOrderRow,
  RequestScope,
  TireConnectInventoryDetailResponse,
  TireLookupSizeOption,
} from "./mock-types";

export type { GetRepairOrdersParams, CompanyAppSettings } from "./mock-types";

// ---------------------------------------------------------------------------
// Repair orders
// ---------------------------------------------------------------------------

const MOCK_REPAIR_ORDERS: RepairOrderRow[] = [
  {
    _id: "ro-001",
    code: "RO-2024-001",
    title: "Johnson - 2019 Toyota Camry",
    estimateBy: "Mike Johnson",
    vehicle: { year: "2019", make: "Toyota", model: "Camry" },
    workFlowStatus: { name: "In Progress" },
    isPaidFull: false,
    isPaidPartial: false,
    authorizationStatus: "authorized",
    serviceWriter: { name: "Sarah Chen" },
    createdAt: "2024-11-15T09:30:00Z",
  },
  {
    _id: "ro-002",
    code: "RO-2024-002",
    title: "Williams - 2021 Honda Civic",
    estimateBy: "David Williams",
    vehicle: { year: "2021", make: "Honda", model: "Civic" },
    workFlowStatus: { name: "Waiting for Parts" },
    isPaidFull: false,
    isPaidPartial: true,
    authorizationStatus: "pending",
    serviceWriter: { name: "Sarah Chen" },
    createdAt: "2024-11-14T14:20:00Z",
  },
  {
    _id: "ro-003",
    code: "RO-2024-003",
    title: "Garcia - 2020 Ford F-150",
    estimateBy: "Maria Garcia",
    vehicle: { year: "2020", make: "Ford", model: "F-150" },
    workFlowStatus: { name: "Completed" },
    isPaidFull: true,
    isPaidPartial: false,
    authorizationStatus: "authorized",
    serviceWriter: { name: "Tom Bradley" },
    createdAt: "2024-11-13T11:00:00Z",
  },
  {
    _id: "ro-004",
    code: "RO-2024-004",
    title: "Thompson - 2018 Chevrolet Silverado",
    estimateBy: "James Thompson",
    vehicle: { year: "2018", make: "Chevrolet", model: "Silverado" },
    workFlowStatus: { name: "New" },
    isPaidFull: false,
    isPaidPartial: false,
    authorizationStatus: "pending",
    serviceWriter: { name: "Tom Bradley" },
    createdAt: "2024-11-16T08:15:00Z",
  },
  {
    _id: "ro-005",
    code: "RO-2024-005",
    title: "Lee - 2022 BMW X5",
    estimateBy: "Jennifer Lee",
    vehicle: { year: "2022", make: "BMW", model: "X5" },
    workFlowStatus: { name: "In Progress" },
    isPaidFull: false,
    isPaidPartial: false,
    authorizationStatus: "authorized",
    serviceWriter: { name: "Sarah Chen" },
    createdAt: "2024-11-16T10:45:00Z",
  },
];

export async function getRepairOrders(
  _params: unknown,
  _companyId?: string | null,
  _shopId?: string | null
) {
  return {
    records: MOCK_REPAIR_ORDERS,
    metaData: { totalRecords: MOCK_REPAIR_ORDERS.length },
  };
}

export async function getEstimateById(
  _estimateId: string,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<EstimateOrderListRecord> {
  return {
    _id: "est-001",
    code: "RO-2024-001",
    title: "Johnson - 2019 Toyota Camry",
    services: [
      {
        _id: "svc-001",
        serviceId: "cat-svc-001",
        title: "Oil Change",
        isChecked: true,
        authorized: true,
        serviceTotal: { total: 89.99, grand: 89.99 },
        items: [
          { _id: "item-001", itemId: "cat-item-001", type: "part", title: "Synthetic Oil 5W-30", quantity: 5, price: 8.99, isTaxable: true },
          { _id: "item-002", itemId: "cat-item-002", type: "labor", title: "Oil Change Labor", quantity: 1, price: 45.0, isTaxable: false },
        ],
      },
      {
        _id: "svc-002",
        serviceId: "cat-svc-002",
        title: "Brake Inspection",
        isChecked: true,
        authorized: true,
        serviceTotal: { total: 49.99, grand: 49.99 },
        items: [
          { _id: "item-003", type: "labor", title: "Brake Inspection Labor", quantity: 1, price: 49.99, isTaxable: false },
        ],
      },
    ],
    total: { total: 139.98 },
    totalCost: { part: 44.95, labor: 94.99, tire: 0, other: 0, sublet: 0, hazmatFee: 0, tireStorage: 0, passThroughTax: 0 },
  };
}

export async function getConcernsByOrder(
  _orderId: string,
  _scope: RequestScope | { companyId?: string | null; shopId?: string | null }
): Promise<CustomerConcern[]> {
  return [
    {
      _id: "concern-001",
      category: "Oil Change",
      concernType: "customer_concern",
      notes: "Regular maintenance — customer reports 5,000 miles since last oil change",
      index: 0,
      services: [{ serviceId: "svc-001", title: "Oil Change" }],
    },
    {
      _id: "concern-002",
      category: "Brake Noise",
      concernType: "customer_concern",
      notes: "Squealing noise when braking at low speed",
      index: 1,
      services: [{ serviceId: "svc-002", title: "Brake Inspection" }],
    },
  ];
}

export async function getCustomer(
  _customerId: string,
  _companyId?: string | null,
  _shopId?: string | null
) {
  return {
    _id: "cust-001",
    fullName: "Mike Johnson",
    companyName: undefined,
    email: "mike.johnson@email.com",
    phone: "(555) 123-4567",
    isActive: true,
  };
}

export async function getVehicleDetail(
  _vehicleId: string,
  _scope?: RequestScope | { companyId?: string | null; shopId?: string | null }
): Promise<CustomerVehicleDetail> {
  return {
    _id: "veh-001",
    name: "2019 Toyota Camry",
    vehicleName: "2019 Toyota Camry SE",
    licensePlateNo: "ABC-1234",
    make: "Toyota",
    model: "Camry",
    year: "2019",
    engine: "2.5L 4-Cyl",
    trim: "SE",
  };
}

export async function getEstimateConcernCatalogLinks(
  _estimateId: string,
  _scope?: { companyId?: string | null; shopId?: string | null }
): Promise<Record<string, string>> {
  return {};
}

export async function postEstimateDraft(
  _companyId?: string | null,
  _shopId?: string | null
) {
  return { _id: `draft-${Date.now()}` };
}

export async function getEstimateInit(
  _estimateId: string,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<EstimateInitResponse> {
  return {
    priorities: [
      { _id: "p1", name: "Normal", isDefault: true },
      { _id: "p2", name: "High" },
    ],
  };
}

export async function putEstimateDetails(
  _estimateId: string,
  _body: unknown,
  _companyId?: string | null,
  _shopId?: string | null
) {
  return { ok: true };
}

export async function putEstimateServices(
  _estimateId: string,
  _body: unknown,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<EstimateOrderListRecord> {
  return getEstimateById(_estimateId, _companyId, _shopId);
}

export async function postOrderConcern(
  _body: PostOrderConcernBody | Record<string, unknown>,
  _scope?: RequestScope
): Promise<PostOrderConcernRecord> {
  return { _id: `concern-${Date.now()}` };
}

export async function putOrderConcern(
  _body: unknown,
  _scope?: RequestScope
) {
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Customers
// ---------------------------------------------------------------------------

export async function getCustomers(
  _params: unknown,
  _companyId?: string | null,
  _shopId?: string | null
) {
  return {
    customers: [
      { _id: "cust-001", fullName: "Mike Johnson", email: "mike.johnson@email.com", phone: "(555) 123-4567", isActive: true },
      { _id: "cust-002", fullName: "David Williams", email: "d.williams@email.com", phone: "(555) 234-5678", isActive: true },
      { _id: "cust-003", fullName: "Maria Garcia", email: "m.garcia@email.com", phone: "(555) 345-6789", isActive: true },
    ],
  };
}

export async function getCustomerVehicles(
  _customerId: string,
  _params?: unknown,
  _companyId?: string | null,
  _shopId?: string | null
) {
  return {
    vehicles: [
      { _id: "veh-001", name: "2019 Toyota Camry", make: "Toyota", model: "Camry", year: "2019", licensePlateNo: "ABC-1234" },
      { _id: "veh-002", name: "2021 Toyota RAV4", make: "Toyota", model: "RAV4", year: "2021", licensePlateNo: "XYZ-5678" },
    ],
  };
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export async function getCatalogServices(
  _params: unknown,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<{ records: CatalogServiceRow[]; totalCount?: number }> {
  return {
    records: [
      { _id: "cat-svc-001", title: "Oil Change", serviceTotal: { total: 89.99 } },
      { _id: "cat-svc-002", title: "Brake Pad Replacement", serviceTotal: { total: 249.99 } },
      { _id: "cat-svc-003", title: "Tire Rotation", serviceTotal: { total: 39.99 } },
      { _id: "cat-svc-004", title: "Engine Diagnostic", serviceTotal: { total: 129.99 } },
    ],
    totalCount: 4,
  };
}

export async function getCatalogServiceById(
  _serviceId: string,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<CatalogServiceRow> {
  return {
    _id: "cat-svc-001",
    title: "Oil Change",
    serviceTotal: { total: 89.99 },
    items: [
      { itemId: "cat-item-001", title: "Synthetic Oil 5W-30", type: "part", count: 5, price: 8.99 },
      { itemId: "cat-item-002", title: "Oil Filter", type: "part", count: 1, price: 12.99 },
      { itemId: "cat-item-003", title: "Oil Change Labor", type: "labor", count: 1, price: 45.0 },
    ],
  };
}

export async function getCatalogItems(
  _params: unknown,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<{ records: CatalogItem[]; totalCount: number; motorVehicleId?: string }> {
  return {
    records: [
      { _id: "cat-item-001", title: "Synthetic Oil 5W-30", type: "part", code: "OIL-5W30", brand: "Mobil 1", price: 8.99, cost: 5.99, isTaxable: true },
      { _id: "cat-item-002", title: "Oil Filter", type: "part", code: "FIL-001", brand: "WIX", price: 12.99, cost: 7.99, isTaxable: true },
      { _id: "cat-item-003", title: "Brake Pads (Front)", type: "part", code: "BRK-FP001", brand: "Wagner", price: 49.99, cost: 28.99, isTaxable: true },
    ],
    totalCount: 3,
  };
}

// ---------------------------------------------------------------------------
// Workboard
// ---------------------------------------------------------------------------

export async function getWorkboardStructure(
  _companyId?: string | null,
  _shopId?: string | null
) {
  return {
    tags: [
      { _id: "tag-001", name: "Warranty", color: "#3b82f6" },
      { _id: "tag-002", name: "Fleet", color: "#10b981" },
    ],
    techs: [
      { _id: "tech-001", name: "Alex Martinez" },
      { _id: "tech-002", name: "Chris Wilson" },
    ],
    kanban: [
      { _id: "wf-001", name: "New" },
      { _id: "wf-002", name: "In Progress" },
      { _id: "wf-003", name: "Waiting for Parts" },
      { _id: "wf-004", name: "Completed" },
    ],
  };
}

// ---------------------------------------------------------------------------
// Payments / Credit memos
// ---------------------------------------------------------------------------

export async function getOrderPayments(
  _estimateId: string,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<RepairOrderPaymentRecord[]> {
  return [];
}

export async function getOrderCreditMemos(
  _estimateId: string,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<CreditMemoRecord[]> {
  return [];
}

// ---------------------------------------------------------------------------
// Deferred services
// ---------------------------------------------------------------------------

export async function getVehicleDeferredServices(
  _vehicleId: string,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<{ services: DeferredServiceRecord[] }> {
  return {
    services: [
      { _id: "def-001", serviceName: "Transmission Flush — declined 2024-09-10", isAddedToRO: false },
      { _id: "def-002", serviceName: "Coolant Flush — recommended at last visit", isAddedToRO: false },
    ],
  };
}

// ---------------------------------------------------------------------------
// Tire lookup
// ---------------------------------------------------------------------------

export async function getTireLookupSizes(
  _params: unknown,
  _companyId?: string | null,
  _shopId?: string | null
): Promise<{ sizes: TireLookupSizeOption[] }> {
  return {
    sizes: [
      { tireSize: "225/45R17", tireWidth: "225", tireProfile: "45" },
      { tireSize: "215/55R17", tireWidth: "215", tireProfile: "55" },
    ],
  };
}

export async function searchTireLookupResults(_params: unknown, _c?: string | null, _s?: string | null) {
  return { tires: { records: [] }, filterOptions: { brands: [], speedRatings: [], loadIndexes: [] }, brands: [], seasons: [] };
}
export async function searchTireHubInventory(_params: unknown, _c?: string | null, _s?: string | null) {
  return { tires: [], brands: [], seasons: [], speedRatings: [], loadIndexes: [] };
}
export async function searchTireConnectInventory(_params: unknown, _c?: string | null, _s?: string | null) {
  return { tires: [], brands: [], seasons: [], speedRatings: [], loadIndexes: [] };
}
export async function getTireConnectConnection(_c?: string | null, _s?: string | null) {
  return { response: null };
}
export async function getTireConnectInventoryDetail(
  _id: string,
  _params: unknown,
  _c?: string | null,
  _s?: string | null
): Promise<{ response: TireConnectInventoryDetailResponse }> {
  return { response: {} };
}
export async function getQtqAddOnServices(_c?: string | null, _s?: string | null) {
  return [];
}

// ---------------------------------------------------------------------------
// Ranked concern catalog
// ---------------------------------------------------------------------------

export async function listRankedConcernCatalog(
  _scope: { companyId?: string | null; shopId?: string | null }
): Promise<ConcernCatalogRecord[]> {
  return [
    { _id: "cc-001", category: "Oil Change", name: "Oil Change" },
    { _id: "cc-002", category: "Brake Noise", name: "Brake Noise" },
    { _id: "cc-003", category: "Check Engine Light", name: "Check Engine Light" },
    { _id: "cc-004", category: "Tire Replacement", name: "Tire Replacement" },
    { _id: "cc-005", category: "AC Not Cooling", name: "AC Not Cooling" },
  ];
}

// ---------------------------------------------------------------------------
// Vehicle endpoints (from @/services/api/endpoints/vehicles)
// ---------------------------------------------------------------------------

export async function getVehicleEnginesByYearMakeModelTrim(
  _params: unknown,
  _c?: string | null,
  _s?: string | null
) {
  return { engines: [{ id: "eng-1", name: "2.5L 4-Cyl" }, { id: "eng-2", name: "3.5L V6" }] };
}

export async function getVehicleTrimsByYearMakeModel(
  _params: unknown,
  _c?: string | null,
  _s?: string | null
) {
  return { trims: [{ id: "trim-1", name: "SE" }, { id: "trim-2", name: "XLE" }] };
}

// ---------------------------------------------------------------------------
// Supabase admin (stub)
// ---------------------------------------------------------------------------

export function createSupabaseAdminClient() {
  return {
    from: (_table: string) => ({
      select: () => ({ eq: () => ({ data: [], error: null }), data: [], error: null }),
    }),
  };
}

// ---------------------------------------------------------------------------
// Server request (stub)
// ---------------------------------------------------------------------------

export async function serverAutoleapRequest<T = unknown>(
  _path: string,
  _scope: unknown,
  _options?: unknown
): Promise<T> {
  return {} as T;
}

// ---------------------------------------------------------------------------
// Company app settings
// ---------------------------------------------------------------------------

export async function getCompanyAppSettings(
  _companyId?: string | null,
  _shopId?: string | null
): Promise<CompanyAppSettings> {
  return {};
}

// ---------------------------------------------------------------------------
// Catalog labor init data
// ---------------------------------------------------------------------------

export async function getCatalogLaborInitData(
  _companyId?: string | null,
  _shopId?: string | null
) {
  return { laborRate: 125, laborCategories: [] };
}

// ---------------------------------------------------------------------------
// Concernator (AI suggestions)
// ---------------------------------------------------------------------------

export async function postConcernator(_body: unknown, _c?: string | null, _s?: string | null) {
  return { suggestions: [] };
}

// ---------------------------------------------------------------------------
// Concern catalog usage / links
// ---------------------------------------------------------------------------

export async function markConcernCatalogUsed(
  _concernCatalogId: string,
  _scope?: unknown
) {
  return { ok: true };
}

export async function upsertEstimateConcernCatalogLink(
  _estimateId: string,
  _concernId: string,
  _catalogConcernId: string,
  _scope?: unknown
) {
  return { ok: true };
}
