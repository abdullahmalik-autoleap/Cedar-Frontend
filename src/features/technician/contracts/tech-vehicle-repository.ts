import type {
  VehicleDetail,
  VehicleFluidsResponse,
  VehicleOrderHistoryResponse,
  VinMileageResponse,
  VinMileageUpdateBody,
} from "../types";

interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

/**
 * Data operations for vehicle details, fluids, history, and mileage.
 */
export interface TechVehicleRepository {
  getDetail(vehicleId: string, scope?: RequestScope): Promise<VehicleDetail>;

  getFluids(
    vehicleId: string,
    scope?: RequestScope
  ): Promise<VehicleFluidsResponse>;

  getOrderHistory(
    vehicleId: string,
    scope?: RequestScope
  ): Promise<VehicleOrderHistoryResponse>;

  getVinMileage(
    estimateId: string,
    scope?: RequestScope
  ): Promise<VinMileageResponse>;

  updateVinMileage(
    estimateId: string,
    body: VinMileageUpdateBody,
    scope?: RequestScope
  ): Promise<unknown>;
}
