// ── Tire Storage ──────────────────────────────────────────────

export interface TireStorageItemBrand {
  brandId: string;
  name: string;
}

export interface TireStorageLocation {
  locationId: string;
  stocked: boolean;
  name: string;
}

export interface TireStorageBin {
  locationId: string;
  binId: string;
  stocked: boolean;
  name: string;
}

export interface TireStorageItemTire {
  _id?: string;
  tireLabel: string;
  tirePosition: string;
  brand: TireStorageItemBrand;
  model: string;
  size: string;
  seasonality: string;
  rimType: string;
  treadDepth: string;
  recommendReplacement: boolean;
  storageLocation: TireStorageLocation | null;
  storageBin: TireStorageBin | null;
}

export interface TireStorageItem {
  _id: string;
  shopId: string;
  type: "tireStorage";
  title: string;
  titleFR: string;
  brand: string;
  model: string;
  size: string;
  seasonality: string;
  count: number;
  category: { name: string; categoryId: string };
  customer: { customerId: string; fullName: string; displayName: string };
  vehicle: { vehicleId: string; name: string };
  storageRO: { orderId: string; code: string };
  tiresInfo: TireStorageItemTire[];
  isInStorage: boolean;
  isReturned: boolean;
  isTireStorageRemoved: boolean;
  tireStorageStatus: string;
  tireStorageTemplateId: string;
  dateOfStorage: string;
  description: string;
  descriptionFR: string;
  associatedInspection?: { inspectionId: string; name: string };
  orderInspectionId?: string;
  tireType?: { isCommercial: boolean };
  externalId?: string;
}

export interface TireStorageLocationOption {
  _id: string;
  title: string;
  nameSort: string;
  totalCapacity: number;
  usedCapacity: number;
}

export interface TireStorageBinOption {
  _id: string;
  title: string;
  nameSort: string;
  locationId: string;
}

export interface TireSizeCombinationResponse {
  widths: number[];
  profiles: number[];
  sizes: number[];
}

export interface VehicleTireSizeOption {
  label: string;
  tireSize: string;
  tireWidth: string;
  tireProfile: string;
  value: string;
}

export interface VehicleTireSizesResponse {
  sizes: VehicleTireSizeOption[];
  brands: string[];
  seasons: string[];
}

export interface TireStorageStatusBody {
  tireStorageId: string;
  orderId: string;
  storageStatus: "store" | "return";
  inspectionId?: string;
}

export interface TireBrandOption {
  _id: string;
  name: string;
}

export interface TireConnectBrandsResponse {
  brands: TireBrandOption[];
}

export const TIRE_POSITIONS = [
  { label: "Front left (FL)", value: "FL" },
  { label: "Front right (FR)", value: "FR" },
  { label: "Rear left (RL)", value: "RL" },
  { label: "Rear right (RR)", value: "RR" },
] as const;

export const RIM_TYPES = ["Alloy", "Steel", "None"] as const;

export const SEASONALITY_OPTIONS = [
  { label: "Summer", value: "summer" },
  { label: "Winter", value: "winter" },
  { label: "All-Season", value: "all-season" },
] as const;
