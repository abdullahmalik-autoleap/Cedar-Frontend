import type {
  TireConnectBrandsResponse,
  TireSizeCombinationResponse,
  TireStorageBinOption,
  TireStorageItem,
  TireStorageLocationOption,
  TireStorageStatusBody,
  VehicleTireSizesResponse,
} from "../types";

interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

/**
 * Data operations for tire storage management.
 */
export interface TechTireStorageRepository {
  getItem(itemId: string, scope?: RequestScope): Promise<TireStorageItem>;

  updateItem(
    itemId: string,
    body: Partial<TireStorageItem>,
    scope?: RequestScope
  ): Promise<unknown>;

  updateStorageStatus(
    body: TireStorageStatusBody,
    scope?: RequestScope
  ): Promise<unknown>;

  getLocations(
    search?: string,
    scope?: RequestScope
  ): Promise<TireStorageLocationOption[]>;

  getBins(
    locationId: string,
    search?: string,
    scope?: RequestScope
  ): Promise<TireStorageBinOption[]>;

  getSizeCombinations(
    params?: { width?: number; profile?: number },
    scope?: RequestScope
  ): Promise<TireSizeCombinationResponse>;

  getVehicleTireSizes(
    vehicleBaseId: string,
    scope?: RequestScope
  ): Promise<VehicleTireSizesResponse>;

  getBrands(
    params: { tireWidth: string; tireProfile: string; tireSize: string },
    scope?: RequestScope
  ): Promise<TireConnectBrandsResponse>;
}
