export interface VehicleLookupRecord {
  Year?: number | string;
  Make?: string;
  Model?: string;
  SubModel?: string;
  engine?: string;
  VIN?: string;
  licensePlateNo?: string;
  state?: { state: string; stateCode: string };
  TransmissionType?: string;
  TransmissionSpeed?: string;
  TransmissionMfrCode?: string;
  DriveType?: string;
  isCarfaxConnected?: boolean;
  VehicleID?: string;
  [key: string]: unknown;
}

export interface VehicleStateOption {
  _id: string;
  state: string;
  stateCode: string;
  country: string;
  isInActive: boolean;
}

export interface CreateVehiclePayload {
  name: string;
  vehicleName: string;
  VIN: string;
  ODM: { reading: string; readingDate: string; mileageMeasuringUnit: string }[];
  plate: string;
  year: number;
  make: string;
  trim: string;
  model: string;
  notes: string;
  licensePlateNo: string;
  engine: string;
  isMotorConnected: boolean;
  isCarfaxConnected: boolean;
  apiResponse: VehicleLookupRecord | null;
  customerId: string;
  customerName: string;
  registrationState: string;
  registrationStateCode: string;
  vehicleCheck: boolean;
  transmission: string;
  driveType: string;
  color: string;
  tags: { _id?: string; name: string; color: string; type: string }[];
  unitNumber: string;
}

export interface CreateVehicleResponse {
  _id?: string;
  [key: string]: unknown;
}

export type VehicleSearchMode = "LP" | "VIN";

export interface VehicleSearchResult {
  vehicle: VehicleLookupRecord;
  source?: string;
  mode: VehicleSearchMode;
}

export interface VehicleYmmSelection {
  year: string;
  make: string;
  model: string;
  trim: string;
  engine: string;
}

export interface VehicleStateSelection extends VehicleStateOption {}
