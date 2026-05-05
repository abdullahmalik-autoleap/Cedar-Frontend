export type LaborTimeEstimateVehicleContext = {
  yearid?: string | number;
  makeid?: string | number;
  make?: string;
  modelid?: string | number;
  model?: string;
  basevehicleids?: string[];
  submodelid?: string | number;
  trim?: string;
  engineconfigid?: string | number;
  engine?: string;
  drivetypeid?: string | number;
  drivetype?: string;
  transmissionid?: string | number;
  transmission?: string;
};

export type LaborTimeEstimateJobContext = {
  PartTerminologyID?: number;
  PartTerminologyName?: string;
  operation_id?: number;
  operation?: string;
  PositionID?: number;
  position?: string;
};

export interface LaborTimeEstimateSelectionSummary {
  vehicle?: LaborTimeEstimateVehicleContext;
  job?: LaborTimeEstimateJobContext;
}

export interface LaborTimeEstimateResult {
  time_band: string;
  labor_hours: number;
  confidence: string;
  rationale: string;
}

export interface LaborTimeEstimateErrorBody {
  error: string;
  details?: unknown;
  raw?: string;
}
