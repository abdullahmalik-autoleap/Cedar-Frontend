/**
 * Stub types originally from @/services/api/types, @/services/api/client,
 * @/services/api/server/autoleap-server-request, and @/services/napa/types.
 *
 * These are minimal structural placeholders so that feature code compiles
 * after the services/ directory was removed. Every property accessed by
 * existing repair-orders feature code is defined here — but bodies are
 * intentionally loose (many fields are optional) because the real API
 * layer is gone and only mock data flows through.
 */

// ---------------------------------------------------------------------------
// Core domain types
// ---------------------------------------------------------------------------

export interface Customer {
  _id: string;
  fullName: string;
  companyName?: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
}

export interface CustomerVehicleDetail {
  _id: string;
  name?: string;
  vehicleName?: string;
  licensePlateNo?: string;
  make?: string;
  model?: string;
  year?: string | number;
  engine?: string;
  trim?: string;
  subModel?: string;
  vehicleBaseId?: string;
  baseVehicleId?: string;
  apiResponse?: Record<string, unknown>;
  vcDbApiResponse?: Record<string, unknown>;
  EN?: string;
  CO?: string;
  SM?: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Repair order list / workboard
// ---------------------------------------------------------------------------

export interface RepairOrderRow {
  _id: string;
  code?: string;
  title?: string;
  estimateBy?: string;
  vehicle?: Record<string, unknown>;
  workFlowStatus?: { name?: string };
  isPaidFull?: boolean;
  isPaidPartial?: boolean;
  authorizationStatus?: string;
  serviceWriter?: { name?: string };
  createdAt?: string;
  [key: string]: unknown;
}

export interface WorkboardOrderCard {
  orderId: string;
  code: string;
  title: string;
  customer?: Record<string, unknown>;
  vehicle?: Record<string, unknown>;
  workFlowStatus?: { name?: string };
  isPaidFull?: boolean;
  isPaidPartial?: boolean;
  authorizationStatus: string;
  serviceWriter?: { name?: string };
  workFlowDate?: string;
  [key: string]: unknown;
}

export interface WorkboardEnhancedTag {
  _id: string;
  name: string;
  color?: string;
  [key: string]: unknown;
}

export interface WorkboardTech {
  _id: string;
  name: string;
  [key: string]: unknown;
}

export interface WorkflowColumn {
  _id: string;
  name: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Estimate / financial
// ---------------------------------------------------------------------------

export interface RepairOrderEstimateServiceItem {
  _id?: string;
  itemId?: string;
  serviceId?: string;
  type?: string;
  lineItemType?: string;
  title?: string;
  titleFR?: string;
  quantity?: number;
  count?: number;
  price?: number;
  cost?: number;
  isTaxable?: boolean;
  discountType?: string;
  discountValue?: number;
  discount?: { value?: number; cap?: number; type?: string; name?: string };
  partTerminologyID?: string;
  partTerminologyId?: string;
  itemSourceId?: string;
  poNumber?: string;
  supplierName?: string;
  imgUrl?: string;
  imageUrl?: string;
  lineCartId?: string;
  lineCardId?: string;
  storeId?: string;
  orderItemId?: string;
  [key: string]: unknown;
}

export interface RepairOrderEstimateService {
  _id?: string;
  serviceId?: string;
  title?: string;
  titleFR?: string;
  serviceTotal?: CatalogServiceTotal | Record<string, unknown>;
  isChecked?: boolean;
  authorized?: boolean;
  items?: RepairOrderEstimateServiceItem[];
  [key: string]: unknown;
}

export interface EstimateOrderListRecord {
  _id?: string;
  code?: string;
  title?: string;
  services?: RepairOrderEstimateService[] | unknown[];
  customer?: unknown;
  vehicle?: unknown;
  customerId?: string;
  customerID?: string;
  vehicleId?: string;
  vehicleID?: string;
  total?: { total?: number };
  totalCost?: {
    part?: number;
    labor?: number;
    tire?: number;
    other?: number;
    sublet?: number;
    hazmatFee?: number;
    tireStorage?: number;
    passThroughTax?: number;
  };
  workFlowStatus?: unknown;
  [key: string]: unknown;
}

export type RepairOrderFinancialSnapshot = EstimateOrderListRecord;

export interface RepairOrderPaymentRecord {
  _id: string;
  amount?: number;
  method?: string;
  date?: string;
  [key: string]: unknown;
}

export interface CreditMemoRecord {
  _id: string;
  amount?: number;
  reason?: string;
  date?: string;
  [key: string]: unknown;
}

export interface EstimateInitResponse {
  priorities?: Array<{ _id: string; name: string; isDefault?: boolean }>;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export type CatalogItemApiType =
  | "part"
  | "labor"
  | "tire"
  | "hazmatFee"
  | "bundle"
  | "discount"
  | "tireStorageTemplate";

export type CatalogItemsActiveStatusQuery = "true" | "false" | "all";

export interface CatalogServiceTotal {
  total?: number;
  grand?: number;
  [key: string]: unknown;
}

export interface CatalogServiceLineItem {
  itemId: string;
  title: string;
  type: string;
  count?: number;
  price?: number;
  [key: string]: unknown;
}

export interface CatalogServiceRow {
  _id: string;
  title?: string | null;
  titleFR?: string | null;
  serviceTotal?: CatalogServiceTotal;
  items?: unknown[];
  qtqDefault?: boolean;
  [key: string]: unknown;
}

export interface CatalogItem {
  _id: string;
  title?: string | null;
  titleFR?: string | null;
  type?: string;
  code?: string | null;
  brand?: string | null;
  cost?: number;
  price?: number;
  count?: number;
  shopDetails?: Array<{ price?: number; maxQuantity?: number }>;
  isTaxable?: boolean;
  discountType?: string;
  discountValue?: number;
  discountOn?: string;
  category?: { _id?: string; categoryId?: string };
  [key: string]: unknown;
}

export interface CatalogInspectionRow {
  _id: string;
  title?: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Concerns
// ---------------------------------------------------------------------------

export interface CustomerConcernServiceLine {
  serviceId?: string;
  title?: string;
  [key: string]: unknown;
}

export interface CustomerConcern {
  _id: string;
  category?: string;
  concernType?: string;
  notes: string;
  index: number;
  services?: CustomerConcernServiceLine[];
  [key: string]: unknown;
}

export interface ConcernatorSuggestion {
  type: string;
  category: string;
  description: string;
  next_steps?: string;
}

export interface PostOrderConcernBody {
  notes: string;
  services: unknown[];
  isUpdated: boolean;
  index: number;
  concernType: string;
  category: string;
  concernNumber: number;
  orderId: string;
  concernCreatedFrom: string;
  [key: string]: unknown;
}

export interface PostOrderConcernRecord {
  _id: string;
  [key: string]: unknown;
}

export interface ConcernCatalogRecord {
  _id: string;
  category?: string;
  name?: string;
  [key: string]: unknown;
}

export interface ConcernLinkedItem {
  _id: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Tire types
// ---------------------------------------------------------------------------

export type TireCatalogSource = "local" | "tireHub" | "tireConnect";

export interface TireLookupSizeOption {
  tireSize: string;
  tireWidth: string;
  tireProfile: string;
  [key: string]: unknown;
}

export interface TireLookupVehicleParams {
  vehicleBaseId: string;
  EN: string;
  CO: string;
  SM: string;
  name: string;
}

export interface TireLookupSizesParams extends TireLookupVehicleParams {
  fetchSizes: boolean;
  fetchTireHubWareHouses: boolean;
  availability: string;
}

export interface TireLookupSearchParams extends TireLookupVehicleParams {
  fetchSizes: boolean;
  sizes: string;
  fetchQTQData: boolean;
  tireWidth: string;
  tireProfile: string;
  tireSize: string;
  limit: number;
  page: number;
  availability: string;
  fetchFilterOptions: boolean;
}

export interface TireHubInventoryParams {
  tireSize: string;
  tireWidth: string;
  tireProfile: string;
  brand: string;
  leadTime: string;
  loadIndex: string;
  orderBy: string;
  speedRating: string;
  availability: string;
  warehouses: string;
  pageSize: number;
  pageNumber: number;
  inventoryType: string;
  fetchQTQData: boolean;
}

export interface TireConnectInventoryParams {
  tireSize: string;
  tireWidth: string;
  tireProfile: string;
  brands: string;
  loadIndex: string;
  speedRating: string;
  season: string;
  orderBy: string;
  availability: string;
  pageSize: number;
  pageNumber: number;
  inventoryType: string;
  isFiltersNeeded: boolean;
  fetchQTQData: boolean;
  qty: number;
}

export type TireAvailabilityChannelType =
  | "inStore"
  | "connectedStore"
  | "primarySupplier"
  | "otherSupplier";

export interface TireAvailabilityChannel {
  sourceType: TireAvailabilityChannelType;
  name: string;
  quantity: number;
  leadTime: string;
  estimatedDelivery: string;
  supplierId?: string;
  supplierName?: string;
}

export interface TireInventoryWarehouse {
  name: string;
  quantity: number;
  leadTime: string;
  distanceMiles: number;
  estimatedDelivery: string;
}

export interface TireInventory {
  totalQuantity: number;
  inStock: boolean;
  nearestLeadTime: string;
  nearestDistanceMiles: number;
  nearestDeliveryDate: string;
  warehouses: TireInventoryWarehouse[];
  inStore: TireAvailabilityChannel | null;
  connectedStores: TireAvailabilityChannel[];
  primarySupplier: TireAvailabilityChannel | null;
  otherSuppliers: TireAvailabilityChannel[];
  bestChannel: "inStore" | "connectedStore" | "primarySupplier" | "otherSupplier" | "none";
}

export interface NormalizedTireRecord {
  sourceId: string;
  source: TireCatalogSource;
  brand: string;
  model: string;
  title: string;
  size: string;
  season: string;
  speedRating: string;
  loadIndex: string;
  price: number;
  cost: number;
  image: string;
  availability: string;
  inventory: TireInventory;
  warranty: string;
  originalRecord: unknown;
  partNumber?: string;
  id?: string | number;
}

export interface TireLookupRecord {
  _id?: string;
  title?: string;
  name?: string;
  brand?: unknown;
  model?: unknown;
  size?: unknown;
  tireSize?: unknown;
  seasonality?: unknown;
  season?: unknown;
  speedRating?: unknown;
  loadIndex?: unknown;
  price?: number;
  cost?: number;
  image?: string;
  count?: number;
  availability?: string;
  warranty?: string;
  [key: string]: unknown;
}

export interface TireHubInventoryRecord {
  itemId?: string;
  brand?: unknown;
  model?: unknown;
  tireSize?: unknown;
  season?: unknown;
  speedRating?: unknown;
  loadIndex?: unknown;
  basePrice?: number;
  listPrice?: number;
  ecommerceImageUrl?: string;
  itemAvailability?: unknown[];
  numericItemId?: string;
  warrantyMiles?: unknown;
  [key: string]: unknown;
}

export interface TireConnectInventoryRecord {
  id?: string | number;
  brand?: unknown;
  model?: unknown;
  size?: unknown;
  season?: unknown;
  speed_rating?: unknown;
  load_index?: unknown;
  price?: number;
  cost?: number;
  image?: string;
  quantity?: number;
  is_in_stock?: boolean;
  stock?: unknown[];
  part_number?: string;
  mileage_rating?: unknown;
  [key: string]: unknown;
}

export interface TireConnectInventoryDetailResponse {
  localTires?: Array<{
    stockDetails?: Array<{ countAvailable?: number }>;
    locations?: Array<{ name?: string }>;
  }>;
  tire?: Array<{
    quantity?: number;
    supplier?: { name?: string; nice_name?: string };
    delivery_date_time?: unknown;
    branches?: Array<{
      quantity?: number;
      name?: string;
      branch?: string;
      delivery_date_time?: unknown;
    }>;
  }>;
  response?: unknown;
  [key: string]: unknown;
}

export interface TireConnectConnectionResponse {
  settings?: {
    supplierSettings?: Array<{
      id?: string;
      supplier?: string;
      name?: string;
      isPrimary?: boolean;
      markPrimary?: boolean;
    }>;
  };
  [key: string]: unknown;
}

export interface TireLookupFilterOptions {
  brands?: string[];
  seasons?: string[];
  speedRatings?: string[];
  loadIndexes?: string[];
}

// ---------------------------------------------------------------------------
// Purchase orders / PartsTech
// ---------------------------------------------------------------------------

export interface OnlinePurchaseOrderRow {
  _id: string;
  totalAmount?: number;
  [key: string]: unknown;
}

export interface PurchaseOrderDetail {
  _id?: string;
  [key: string]: unknown;
}

export interface PartsTechQuoteEntry {
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Deferred services
// ---------------------------------------------------------------------------

export interface DeferredServiceRecord {
  _id: string;
  serviceName?: string;
  isAddedToRO?: boolean;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// NAPA
// ---------------------------------------------------------------------------

export interface NapaRoPart {
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Company / App settings
// ---------------------------------------------------------------------------

export interface CompanyAppSettings {
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// API scope / client types
// ---------------------------------------------------------------------------

export interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

export interface ServerAutoleapScope {
  companyId?: string;
  shopId?: string;
  token: string;
}

// ---------------------------------------------------------------------------
// GetRepairOrdersParams (used by useRepairOrders)
// ---------------------------------------------------------------------------

export interface GetRepairOrdersParams {
  page: number;
  limit: number;
  startDate: string;
  endDate: string;
  searchQuery: string;
  filterParams: URLSearchParams;
}
