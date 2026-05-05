export type CatalogItemApiType = "part" | "labor" | "tire" | "fee" | "discount" | "bundle" | "tire-storage";

export interface CatalogItem {
  _id: string;
  name: string;
  type: CatalogItemApiType;
  partNumber?: string;
  description?: string;
  price?: number;
  cost?: number;
  taxable?: boolean;
  active?: boolean;
  categoryId?: string;
  categoryName?: string;
  tags?: CatalogItemTagRef[];
  supplierId?: string;
  supplierName?: string;
  brand?: string;
  uom?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CatalogItemTagRef {
  _id: string;
  name: string;
}

export interface CatalogItemsActiveStatusQuery {
  isActive?: boolean;
  type?: CatalogItemApiType;
  search?: string;
  page?: number;
  limit?: number;
  tags?: string[];
}

export interface CatalogItemCategory {
  _id: string;
  name: string;
  parentId?: string;
  type: CatalogItemApiType;
}

export interface CatalogInspectionRow {
  _id: string;
  name: string;
  category: string;
  items: CatalogInspectionItem[];
  active?: boolean;
}

export interface CatalogInspectionItem {
  _id: string;
  name: string;
  type: string;
}

export interface CatalogServiceRow {
  _id: string;
  name: string;
  description?: string;
  laborHours?: number;
  laborRate?: number;
  totalPrice?: number;
  active?: boolean;
  categoryId?: string;
  categoryName?: string;
  items?: CatalogServiceLineItem[];
  tags?: CatalogItemTagRef[];
}

export interface CatalogServiceLineItem {
  _id: string;
  name: string;
  type: CatalogItemApiType;
  quantity: number;
  price: number;
  cost?: number;
  partNumber?: string;
  taxable?: boolean;
}

export interface CatalogServiceTotal {
  laborTotal: number;
  partsTotal: number;
  feesTotal: number;
  discountTotal: number;
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
}

export interface CatalogServiceDetail extends CatalogServiceRow {
  inspections?: CatalogServiceInspectionPayload[];
  categories?: CatalogServiceCategoryPayload[];
}

export interface CatalogServiceCategoryPayload {
  _id: string;
  name: string;
}

export interface CatalogServiceInspectionPayload {
  _id: string;
  name: string;
}

export interface CatalogServiceItemPayload {
  itemId: string;
  name: string;
  type: CatalogItemApiType;
  quantity: number;
  price: number;
  cost?: number;
}

export interface CatalogServiceTagPayload {
  _id: string;
  name: string;
}

export interface CreateCatalogServicePayload {
  name: string;
  description?: string;
  laborHours?: number;
  laborRate?: number;
  items?: CatalogServiceItemPayload[];
  inspections?: CatalogServiceInspectionPayload[];
  categories?: CatalogServiceCategoryPayload[];
  tags?: CatalogServiceTagPayload[];
}

export interface UpdateCatalogServicePayload extends CreateCatalogServicePayload {
  _id: string;
}

export interface CatalogLaborInitPricing {
  defaultRate: number;
  rateType: string;
  categories: CatalogItemCategory[];
}

export interface CatalogTagRecord {
  _id: string;
  name: string;
  color?: string;
}

export interface CatalogSupplierRow {
  _id: string;
  name: string;
  contactName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  active?: boolean;
}

export interface CatalogWarrantyRow {
  _id: string;
  name: string;
  warrantyType: CatalogWarrantyItemType;
  partType?: CatalogWarrantyPartType;
  termMonths?: number;
  termMiles?: number;
  pricing?: CatalogWarrantyPricingConfig;
  brandProductGroups?: CatalogWarrantyBrandProductGroups;
  taxable?: boolean;
  active?: boolean;
  description?: string;
}

export type CatalogWarrantyItemType = "parts" | "labor" | "parts_and_labor";
export type CatalogWarrantyPartType = "oem" | "aftermarket" | "all";

export interface CatalogWarrantyPricingConfig {
  type: string;
  amount?: number;
  percent?: number;
}

export interface CatalogWarrantyBrandProductGroups {
  brands?: string[];
  productGroups?: string[];
}

export interface CatalogDiscountInitData {
  categories: CatalogDiscountCodeMasterCategory[];
  tags: CatalogTagRecord[];
}

export interface CatalogDiscountCodeMasterCategory {
  _id: string;
  name: string;
  code?: string;
}

export interface CodeMasterListRecord {
  _id: string;
  name: string;
  code: string;
  type: string;
  active?: boolean;
}

export interface CreateCatalogPartPayload {
  name: string;
  partNumber?: string;
  description?: string;
  price?: number;
  cost?: number;
  supplierId?: string;
  categoryId?: string;
  brand?: string;
  taxable?: boolean;
  tags?: string[];
}

export interface CreateCatalogLaborPayload {
  name: string;
  description?: string;
  hours?: number;
  rate?: number;
  categoryId?: string;
  taxable?: boolean;
}

export interface CreateCatalogTirePayload {
  name: string;
  brand?: string;
  size?: string;
  partNumber?: string;
  price?: number;
  cost?: number;
  taxable?: boolean;
}

export interface CreateCatalogTireStoragePayload {
  name: string;
  vehicleId?: string;
  customerId?: string;
  tireDescription?: string;
  location?: string;
  category?: TireStorageCategoryRef;
}

export interface TireStorageCategoryRef {
  _id: string;
  name: string;
}

export interface CreateCatalogHazmatFeePayload {
  name: string;
  amount: number;
  description?: string;
  taxable?: boolean;
}

export interface CreateCatalogDiscountPayload {
  name: string;
  discountType: string;
  amount?: number;
  percent?: number;
  categoryId?: string;
  tags?: string[];
}

export interface UpdateCatalogDiscountPayload extends CreateCatalogDiscountPayload {
  _id: string;
}

export interface CreateCatalogBundlePayload {
  name: string;
  description?: string;
  items: BundleSubItemPayload[];
  price?: number;
}

export interface BundleSubItemPayload {
  itemId: string;
  name: string;
  type: CatalogItemApiType;
  quantity: number;
  price: number;
}

export interface CatalogPartInitQboItem {
  _id: string;
  name: string;
  type?: string;
}

export interface CatalogTireInitLocation {
  _id: string;
  name: string;
}

export interface CatalogTireInitSupplier {
  _id: string;
  name: string;
  code?: string;
}

export interface CatalogLaborInitQboItem {
  _id: string;
  name: string;
  type?: string;
}

export interface CatalogLaborClassificationCategory {
  _id: string;
  name: string;
  code?: string;
  subcategories?: CatalogLaborClassificationSubCategory[];
}

export interface CatalogLaborClassificationSubCategory {
  _id: string;
  name: string;
  code?: string;
  subsubcategories?: CatalogLaborClassificationSubSubCategory[];
}

export interface CatalogLaborClassificationSubSubCategory {
  _id: string;
  name: string;
  code?: string;
}

export type SalesCodeItemType = "part" | "labor" | "tire" | "fee" | "discount";

export interface SalesCodeCategory {
  _id: string;
  name: string;
  code: string;
}

export interface SalesCodeDetail {
  _id: string;
  name: string;
  code: string;
  itemType: SalesCodeItemType;
  category?: SalesCodeCategory;
}

export interface SalesCodeGroup {
  _id: string;
  name: string;
  items: SalesCodeItem[];
}

export interface SalesCodeItem {
  _id: string;
  name: string;
  code: string;
}

export interface CodeMasterSubCategory {
  _id: string;
  name: string;
  code: string;
}

export interface CodeMasterSubSubCategory {
  _id: string;
  name: string;
  code: string;
}

export interface CodeMasterTopCategory {
  _id: string;
  name: string;
  code: string;
  subcategories?: CodeMasterSubCategory[];
}

export interface CreateSalesCodePayload {
  name: string;
  code: string;
  itemType: SalesCodeItemType;
  categoryId?: string;
}

export interface CatalogPartLookItem {
  _id: string;
  name: string;
  partNumber?: string;
  type: CatalogItemApiType;
  price?: number;
}

export interface CompanyAppSettings {
  _id: string;
  companyId: string;
  defaultLaborRate?: number;
  defaultTaxRate?: number;
  currency?: string;
  locale?: string;
  features?: Record<string, boolean>;
}
