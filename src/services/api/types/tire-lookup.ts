export type TireCatalogSource = "tireconnect" | "tirehub" | "manual";

export type TireAvailabilityChannel = "local" | "warehouse" | "drop_ship";

export interface TireLookupSizeOption {
  width: string;
  aspectRatio: string;
  rimDiameter: string;
  label: string;
}

export interface TireLookupFilterOptions {
  brands: string[];
  speedRatings: string[];
  loadIndexes: string[];
  sources: TireCatalogSource[];
  priceRange: { min: number; max: number };
}

export interface NormalizedTireRecord {
  _id: string;
  brand: string;
  model: string;
  size: string;
  partNumber: string;
  price: number;
  cost?: number;
  source: TireCatalogSource;
  availability: TireAvailabilityChannel[];
  speedRating?: string;
  loadIndex?: string;
  treadDepth?: number;
  imageUrl?: string;
  inventory?: TireInventory[];
}

export interface TireInventory {
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  warehouses?: TireInventoryWarehouse[];
}

export interface TireInventoryWarehouse {
  id: string;
  name: string;
  quantity: number;
  estimatedDelivery?: string;
}

export interface TireConnectConnectionResponse {
  connected: boolean;
  accountId?: string;
  accountName?: string;
}

export interface TireConnectInventoryDetailResponse {
  records: TireConnectInventoryRecord[];
  total: number;
}

export interface TireConnectInventoryRecord {
  partNumber: string;
  brand: string;
  model: string;
  size: string;
  price: number;
  cost?: number;
  quantity: number;
  warehouse?: string;
}

export interface TireConnectInventoryByPartNumberItem {
  partNumber: string;
  brand: string;
  model: string;
  size: string;
  price: number;
  cost?: number;
  quantity: number;
  locations: Array<{ name: string; qty: number }>;
}

export interface TireConnectInventoryParams {
  size?: string;
  brand?: string;
  page?: number;
  limit?: number;
}

export interface TireHubInventoryRecord {
  partNumber: string;
  brand: string;
  model: string;
  size: string;
  price: number;
  quantity: number;
}

export interface TireHubInventoryParams {
  size?: string;
  brand?: string;
  page?: number;
  limit?: number;
}

export interface TireLookupRecord {
  _id: string;
  brand: string;
  model: string;
  size: string;
  partNumber: string;
  price: number;
  source: TireCatalogSource;
}

export interface TireLookupSearchParams {
  width?: string;
  aspectRatio?: string;
  rimDiameter?: string;
  brand?: string;
  page?: number;
  limit?: number;
}

export interface TireLookupSizesParams {
  vehicleId?: string;
  year?: string;
  make?: string;
  model?: string;
}

export interface TireLookupVehicleParams {
  year?: string;
  make?: string;
  model?: string;
  trim?: string;
}
