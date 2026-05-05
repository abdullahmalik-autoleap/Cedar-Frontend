// ── Vehicle ────────────────────────────────────────────────────

export interface FluidSpec {
  name: string;
  specs: string;
}

export interface VehicleFluidsResponse {
  fliudSpecs: FluidSpec[];
}

export interface VehicleDetail {
  _id: string;
  name: string;
  vehicleName?: string;
  year: number;
  make: string;
  model: string;
  trim?: string;
  VIN: string;
  engine?: string;
  licensePlateNo?: string;
  bodyStyle?: string;
  connectedVia?: string;
  /** Motor catalog / base vehicle id (string or number in some API payloads). */
  motorVehicleId?: string | number | null;
  vehicleBaseId?: string | number | null;
  isMotorConnected: boolean;
  isCarfaxConnected: boolean;
  isPartsTechConnected: boolean;
  ODM: Array<{
    reading: number;
    readingDate: string;
    mileageMeasuringUnit?: string;
    createdBy?: { userId: string; userName: string };
    estimate?: { estimateId: string; code: string };
  }>;
}

export interface VehicleOrderHistoryRecord {
  _id: string;
  code?: string;
  customer: { fullName: string; customerId: string };
  total: { total: number; grand: number };
  createdAt: string;
  workFlowStatus?: { name: string };
  services?: Array<{ title: string; serviceTotal?: { total: number } }>;
}

export interface VehicleOrderHistoryResponse {
  orders: {
    currentOwner: VehicleOrderHistoryRecord[];
    previousOwner?: VehicleOrderHistoryRecord[];
  };
}

export interface VinMileageResponse {
  VIN: string;
  mileage?: string;
}

export interface VinMileageUpdateBody {
  isForceUpdate: boolean;
  isUpdateAcrossSystem: boolean;
  mileage: string;
  vin: string;
}
