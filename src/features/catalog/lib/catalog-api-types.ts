/**
 * Local stub type definitions for catalog API types.
 *
 * These were originally defined in @/services/api/types (now removed).
 * Shapes are inferred from actual usage across the catalog feature so the
 * UI layer compiles without the backend service layer.
 */

// ── Primitives / enums ───────────────────────────────────────────────────────

export type CatalogItemApiType =
  | "labor"
  | "part"
  | "tire"
  | "tireStorageTemplate"
  | "hazmatFee"
  | "bundle"
  | "discount";

export type CatalogItemsActiveStatusQuery = "all" | "true" | "false";

export type CatalogWarrantyItemType = "part" | "tire";

// ── Warranty sub-types ───────────────────────────────────────────────────────

export interface CatalogWarrantyPartType {
  name?: string;
  id?: string;
  titleFR?: string;
}

export interface CatalogWarrantyBrandProductGroups {
  mode: "allBrands" | "allExceptOne" | "single";
  excludedBrand?: string;
  groups?: Array<{ brandName?: string }>;
}

export type CatalogWarrantyPricingConfig =
  | { mode: "fixed"; amount: number }
  | { mode: "percentage"; rate: number; min?: number; max?: number };

export interface CatalogWarrantyRow {
  _id?: string;
  title?: string;
  itemType?: CatalogWarrantyItemType;
  warrantyType?: string;
  isActive?: boolean;
  isInActive?: boolean;
  partType?: CatalogWarrantyPartType;
  pricingConfig?: CatalogWarrantyPricingConfig;
  brandProductGroups?: CatalogWarrantyBrandProductGroups;
  replacementPeriodMonths?: number;
  proratedPeriodMonths?: number;
  taxable?: boolean;
  autoAddEligible?: boolean;
  [key: string]: unknown;
}

// ── Catalog item (labor, part, tire, bundle, fee, discount) ──────────────────

export interface CatalogItem {
  _id?: string;
  title?: string;
  titleFR?: string;
  type?: string;
  code?: string;
  status?: boolean;
  price?: number;
  cost?: number;
  count?: number;
  markUp?: number;
  isTaxable?: boolean;
  displayHoursOnOrder?: boolean;
  displayDescOnOrder?: boolean;
  commissionable?: boolean;
  isWarrantyEligible?: boolean;
  warrantyEligible?: boolean;
  description?: string;
  descriptionFR?: string;
  notes?: string;
  internalNotes?: string;
  externalId?: string;
  model?: string;
  brand?: string;
  brandId?: string;
  size?: string;
  seasonality?: string;
  tireWidth?: string;
  tireProfile?: string;
  tireSize?: string;
  fetValue?: number;
  hasMarkedInventory?: boolean;
  mileageUnit?: string;
  maxQuantity?: number;
  restockLevel?: number;
  loadIndex?: string;
  loadIndexDual?: string;
  speedRating?: string;
  loadRange?: string;
  sideWallStyle?: string;
  utqg?: string;
  wear?: string;
  traction?: string;
  temp?: string;
  mileageRating?: string;
  discountOn?: string;
  discountType?: string;
  discountValue?: number;
  billRate?: number;
  billableHours?: number;
  costRate?: number;
  costEstimatedHours?: number;
  category?: Record<string, unknown>;
  salesCode?: {
    salesCodeId?: string;
    salesCodePrimaryId?: string;
    title?: string;
    shortName?: string;
    salesGroup?: Record<string, unknown>;
  };
  supplier?: { supplierId?: string; name?: string };
  pricing?: { pricingId?: string; pricingRuleId?: string; name?: string };
  partSpecification?: { brand?: { id?: string; name?: string } };
  partsTechDetails?: { partNumber?: string };
  tireType?: { name?: string; tireTypeId?: string; isCommercial?: boolean };
  shopDetails?: Array<{
    shopId?: string;
    pricing?: Record<string, unknown>;
    price?: number;
    maxQuantity?: number;
    restockLevel?: number;
  }>;
  tags?: Array<{ _id?: string; categoryId?: string; name?: string }>;
  associatedItems?: Array<{ itemId?: string }>;
  locations?: Array<{ locationId?: string; name?: string; warehouseId?: string }>;
  [key: string]: unknown;
}

// ── Inspection ───────────────────────────────────────────────────────────────

export interface CatalogInspectionRow {
  _id?: string;
  title?: string;
  isAlCertified?: boolean;
  category?:
    | { title?: string; titleFR?: string }
    | Array<{ title?: string; titleFR?: string }>;
  [key: string]: unknown;
}

// ── Supplier ─────────────────────────────────────────────────────────────────

export interface CatalogSupplierRow {
  _id?: string;
  name?: string;
  type?: string;
  status?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  [key: string]: unknown;
}

// ── Service ──────────────────────────────────────────────────────────────────

export interface CatalogServiceRow {
  _id?: string;
  title?: string;
  status?: boolean;
  [key: string]: unknown;
}

// ── Code master (categories + sales codes) ───────────────────────────────────

export interface CodeMasterListRecord {
  _id?: string;
  title?: string;
  code?: string;
  [key: string]: unknown;
}

// ── Tags / references ────────────────────────────────────────────────────────

export interface CatalogItemTagRef {
  _id?: string;
  name?: string;
  [key: string]: unknown;
}

export interface CatalogTagRecord {
  _id?: string;
  name?: string;
  [key: string]: unknown;
}

export interface TireStorageCategoryRef {
  _id?: string;
  categoryId?: string;
  categoryName?: string;
  [key: string]: unknown;
}

// ── Labor pricing ────────────────────────────────────────────────────────────

export interface CatalogLaborInitPricing {
  laborRate?: number;
  [key: string]: unknown;
}

// ── Discount init data ───────────────────────────────────────────────────────

export interface CatalogDiscountInitData {
  [key: string]: unknown;
}

export interface CatalogDiscountCodeMasterCategory {
  _id?: string;
  title?: string;
  [key: string]: unknown;
}

// ── Canned-service detail + payload sub-types ────────────────────────────────

export type CatalogItemCategory = Record<string, unknown>;

export interface CatalogServiceTagPayload {
  categoryId?: string;
  name?: string;
  tagType?: string;
}

export type CatalogServiceCategoryPayload = Record<string, unknown>;
export type CatalogServiceInspectionPayload = Record<string, unknown>;

export interface CatalogServiceItemPayload {
  itemId?: string;
  type?: string;
  title?: string;
  titleFR?: string;
  description?: string;
  descriptionFR?: string;
  code?: string;
  count?: number;
  price?: number;
  cost?: number;
  subTotal?: number;
  isTaxable?: boolean;
  commissionable?: boolean;
  displayDescOnOrder?: boolean;
  displayHoursOnOrder?: boolean;
  status?: boolean;
  category?: CatalogItemCategory;
  tags?: CatalogServiceTagPayload[];
  salesCode?: Record<string, unknown>;
  supplier?: Record<string, unknown>;
  pricing?: Record<string, unknown>;
  qboId?: string;
  qboItemRefId?: string;
  discountType?: string;
  discountValue?: number;
  discountOn?: string;
  [key: string]: unknown;
}

export interface CatalogServiceTotal {
  part?: number;
  labor?: number;
  tire?: number;
  other?: number;
  hazmatFee?: number;
  sublet?: number;
  cost?: number;
  total?: number;
  serviceLevelDiscount?: number;
}

export interface CatalogServiceDetail {
  _id?: string;
  title?: string;
  titleFR?: string;
  status?: boolean;
  notes?: string;
  category?: CatalogServiceCategoryPayload;
  tags?: unknown[];
  inspection?: CatalogServiceInspectionPayload;
  items?: CatalogServiceItemPayload[];
  [key: string]: unknown;
}

// ── Create / update payloads (loosely typed — only used as mapper return) ────

export type CreateCatalogTirePayload = Record<string, unknown>;
export type CreateCatalogPartPayload = Record<string, unknown>;
export type CreateCatalogLaborPayload = Record<string, unknown>;
export type CreateCatalogHazmatFeePayload = Record<string, unknown>;
export type CreateCatalogDiscountPayload = Record<string, unknown>;
export type UpdateCatalogDiscountPayload = Record<string, unknown>;
export type CreateCatalogBundlePayload = Record<string, unknown>;
export type CreateCatalogTireStoragePayload = Record<string, unknown>;
export type CreateCatalogServicePayload = Record<string, unknown>;
export type UpdateCatalogServicePayload = Record<string, unknown>;
export type BundleSubItemPayload = Record<string, unknown>;

// ── TireConnect ──────────────────────────────────────────────────────────────

export interface TireConnectInventoryByPartNumberItem {
  season?: string;
  tire_type?: string;
  brand?: string;
  model?: string;
  part_number?: string;
  part_number_original?: string;
  size_w?: string | number;
  size_h?: string | number;
  size_r?: string | number;
  size?: string;
  cost?: number;
  price?: number;
  speed_rating?: string;
  load_index?: string;
  load_index_dual?: string;
  load_range?: string;
  side_wall_style?: string;
  utqg?: string;
  wear?: string;
  traction?: string;
  temp?: string;
  mileage_rating?: string;
  fet?: number;
  [key: string]: unknown;
}

// ── Endpoints / catalog sub-types ────────────────────────────────────────────

export interface SalesCodeGroup {
  _id?: string;
  title?: string;
  items?: SalesCodeItem[];
  [key: string]: unknown;
}

export interface SalesCodeItem {
  _id?: string;
  title?: string;
  code?: string;
  [key: string]: unknown;
}

export interface CityResult {
  city?: string;
  state?: string;
  country?: string;
  [key: string]: unknown;
}

export interface CatalogPartLookItem {
  _id?: string;
  title?: string;
  type?: string;
  code?: string;
  [key: string]: unknown;
}

// ── Part init QBO item ──────────────────────────────────────────────────────

export interface CatalogPartInitQboItem {
  _id?: string;
  qboId?: string;
  title?: string;
  [key: string]: unknown;
}

// ── Labor classification hierarchy ──────────────────────────────────────────

export interface CatalogLaborClassificationCategory {
  _id?: string;
  categoryId: string;
  categoryName: string;
  salesCode?: string;
  [key: string]: unknown;
}

export interface CatalogLaborClassificationSubCategory {
  _id?: string;
  subCategoryId: string;
  subCategoryName: string;
  salesCode?: string;
  [key: string]: unknown;
}

export interface CatalogLaborClassificationSubSubCategory {
  _id?: string;
  subSubCategoryId: string;
  subSubCategoryName: string;
  [key: string]: unknown;
}

// ── Code master (sales code modal) ──────────────────────────────────────────

export type SalesCodeItemType = "part" | "labor" | "tire" | "tireStorage" | "hazmatFee";

export interface CodeMasterTopCategory {
  categoryId: string;
  categoryName: string;
  [key: string]: unknown;
}

export interface CodeMasterSubCategory {
  subCategoryId: string;
  subCategoryName: string;
  [key: string]: unknown;
}

export interface CodeMasterSubSubCategory {
  subSubCategoryId: string;
  subSubCategoryName: string;
  [key: string]: unknown;
}

export interface SalesCodeCategory {
  _id?: string;
  category: { categoryId: string; categoryName: string };
  subCategory?: { subCategoryId: string; subCategoryName: string };
  subSubCategory?: { subSubCategoryId: string; subSubCategoryName: string };
  [key: string]: unknown;
}

export interface SalesCodeDetail {
  itemType?: string;
  salesCodeCategories?: SalesCodeCategory[];
  isAddBtnDisabled?: boolean;
  btnTooltip?: string;
  [key: string]: unknown;
}

export interface CreateSalesCodePayload {
  title: string;
  shortName?: string;
  salesGroup?: { _id: string; name: string; code?: string };
  details?: SalesCodeDetail[];
  [key: string]: unknown;
}
