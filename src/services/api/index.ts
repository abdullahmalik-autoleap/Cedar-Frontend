import type { RequestScope } from "./client";

export type { RequestScope } from "./client";
export type { CompanyAppSettings } from "./types/catalog";
export type { GetRepairOrdersParams };

interface GetRepairOrdersParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  techId?: string;
  workflowId?: string;
}

const noop = async (): Promise<never> => {
  throw new Error("API stub: not implemented");
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type StubFn = (...args: any[]) => Promise<any>;
/* eslint-enable @typescript-eslint/no-explicit-any */

// ── Catalog ────────────────────────────────────────────
export const getCatalogItems: StubFn = noop;
export const getCatalogServices: StubFn = noop;
export const getCatalogServiceById: StubFn = noop;
export const getCatalogInspections: StubFn = noop;
export const getCatalogWarranties: StubFn = noop;
export const getCatalogCodeMasterList: StubFn = noop;
export const getCatalogTags: StubFn = noop;
export const getCatalogPartBrands: StubFn = noop;
export const getCatalogPartClassifications: StubFn = noop;
export const getCatalogPartInitData: StubFn = noop;
export const getCatalogLaborClassifications: StubFn = noop;
export const getCatalogLaborInitData: StubFn = noop;
export const getCatalogTireBrands: StubFn = noop;
export const getCatalogTireClassifications: StubFn = noop;
export const getCatalogTireInitData: StubFn = noop;
export const getCatalogTireStorageCategories: StubFn = noop;
export const getCatalogTireStorageInitData: StubFn = noop;
export const getCatalogTireStorageInspections: StubFn = noop;
export const getCatalogBundleInitData: StubFn = noop;
export const getCatalogPartLookItems: StubFn = noop;
export const getCatalogItemUniqueness: StubFn = noop;
export const getCatalogDiscountCodeMaster: StubFn = noop;
export const getCatalogDiscountInitData: StubFn = noop;
export const getCatalogDiscountTitleUnique: StubFn = noop;
export const getCatalogDiscountTitleUniqueForEdit: StubFn = noop;
export const postCatalogPartItem: StubFn = noop;
export const putCatalogPartItem: StubFn = noop;
export const postCatalogLaborItem: StubFn = noop;
export const putCatalogLaborItem: StubFn = noop;
export const postCatalogTireItem: StubFn = noop;
export const putCatalogTireItem: StubFn = noop;
export const postCatalogTireStorageItem: StubFn = noop;
export const putCatalogTireStorageItem: StubFn = noop;
export const postCatalogBundleItem: StubFn = noop;
export const putCatalogBundleItem: StubFn = noop;
export const postCatalogDiscountItem: StubFn = noop;
export const putCatalogDiscountItem: StubFn = noop;
export const postCatalogService: StubFn = noop;
export const putCatalogService: StubFn = noop;
export const postCatalogTag: StubFn = noop;
export const postTireConnectLookup: StubFn = noop;
export const postWarrantyByItemSpec: StubFn = noop;
export const searchCatalogHazmatFees: StubFn = noop;
export const searchCatalogItemsForBundle: StubFn = noop;
export const getSalesCodeGrouped: StubFn = noop;
export const getCodeMasterClassifications: StubFn = noop;
export const getCodeMasterDetailedList: StubFn = noop;
export const getSalesGroups: StubFn = noop;
export const postCreateSalesCode: StubFn = noop;
export const putUpdateSalesCode: StubFn = noop;

// ── Customers ──────────────────────────────────────────
export const getCustomers: StubFn = noop;
export const getCustomerVehicles: StubFn = noop;

// ── Repair Orders / Estimates ──────────────────────────
export const getRepairOrders: StubFn = noop;
export const getConcernsByOrder: StubFn = noop;
export const getEstimateById: StubFn = noop;
export const getEstimateInit: StubFn = noop;
export const postEstimateDraft: StubFn = noop;
export const putEstimateDetails: StubFn = noop;
export const putEstimateServices: StubFn = noop;
export const putOrderConcern: StubFn = noop;
export const postOrderConcern: StubFn = noop;
export const getVehicleDeferredServices: StubFn = noop;
export const listRankedConcernCatalog: StubFn = noop;
export const getOrderCreditMemos: StubFn = noop;
export const getOrderPayments: StubFn = noop;

// ── Calendar / Appointments ────────────────────────────
export const getConcernsByAppointment: StubFn = noop;
export const getDeclineTemplate: StubFn = noop;
export const updateAppointmentRequest: StubFn = noop;

// ── Tire Lookup ────────────────────────────────────────
export const getTireConnectInventory: StubFn = noop;
export const getTireHubInventory: StubFn = noop;
export const getTireLookupSearch: StubFn = noop;
export const getTireLookupSizes: StubFn = noop;
export const getTireLookupVehicle: StubFn = noop;
export const getTireSizeCombinations: StubFn = noop;
export const getVehicleTireSizes: StubFn = noop;
export const getTireConnectBrands: StubFn = noop;

// ── Technician ─────────────────────────────────────────
export const getInitUserApp: StubFn = noop;
export const getTechEmployee: StubFn = noop;
export const getVehicleDetail: StubFn = noop;
export const updateVinMileage: StubFn = noop;
export const uploadVehicleImage: StubFn = noop;
export const updateVehicleImage: StubFn = noop;
export const getInspectionNotes: StubFn = noop;
export const putMotorSpecificationsDetails: StubFn = noop;
export const getMotorContentList: StubFn = noop;
export const getMotorProcedureDetail: StubFn = noop;
export const getMotorBulletinDetail: StubFn = noop;
export const getMotorWiringDiagram: StubFn = noop;
export const getMotorDefaultServices: StubFn = noop;
export const getCatalogLaborInitData_tech: StubFn = noop;
export const getCompanyAppSettings: StubFn = noop;
export const markConcernCatalogUsed: StubFn = noop;
export const postConcernator: StubFn = noop;
export const upsertEstimateConcernCatalogLink: StubFn = noop;

// ── Tire Storage (Tech) ────────────────────────────────
export const getTireStorageLocations: StubFn = noop;
export const getTireStorageBins: StubFn = noop;
export const getTireStorageItem: StubFn = noop;
export const postTireStorageItem: StubFn = noop;
export const putTireStorageItem: StubFn = noop;
export const deleteTireStorageItem: StubFn = noop;

// ── Vehicle Fluids ─────────────────────────────────────
export const getVehicleFluids: StubFn = noop;
export const updateVehicleFluids: StubFn = noop;

// ── Workboard ──────────────────────────────────────────
export const getEnhancedTags: StubFn = noop;

// ── Reports ────────────────────────────────────────────
export const getEmployeeList: StubFn = noop;

// ── Messaging ──────────────────────────────────────────
export const getConversations: StubFn = noop;
