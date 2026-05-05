export interface MotorGuideFilters {
  year?: string;
  make?: string;
  model?: string;
  trim?: string;
  engine?: string;
  catalogId?: string;
}

export interface MotorContentListItemRaw {
  id: string;
  title: string;
  category?: string;
  subcategory?: string;
  systemId?: string;
  contentType?: string;
}

export interface MotorProcedureDetailRaw {
  id: string;
  title: string;
  steps: MotorProcedureStepRaw[];
  notes?: string;
  warnings?: string[];
  specifications?: Record<string, unknown>;
}

export interface MotorProcedureStepRaw {
  stepNumber: number;
  instruction: string;
  notes?: string;
  imageUrl?: string;
}

export interface MotorBulletinDetailRaw {
  id: string;
  title: string;
  bulletinNumber?: string;
  date?: string;
  description?: string;
  content?: string;
}

export interface MotorWiringDocumentRaw {
  id: string;
  title: string;
  imageUrl?: string;
  svgContent?: string;
  connectors?: MotorWiringConnectorRaw[];
}

export interface MotorWiringConnectorRaw {
  id: string;
  label: string;
  pinCount?: number;
}

export interface MotorDefaultServiceSystemRaw {
  systemId: string;
  systemName: string;
  services: MotorDefaultServiceRaw[];
}

export interface MotorDefaultServiceRaw {
  serviceId: string;
  serviceName: string;
  laborHours?: number;
}

export interface MotorDefaultServicesResponse {
  systems: MotorDefaultServiceSystemRaw[];
}

export const MotorSpecificationDetailType = {
  TORQUE: "TORQUE",
  CAPACITY: "CAPACITY",
  PRESSURE: "PRESSURE",
  DIMENSION: "DIMENSION",
  ELECTRICAL: "ELECTRICAL",
  GENERAL: "GENERAL",
} as const;

export type MotorSpecificationDetailType =
  (typeof MotorSpecificationDetailType)[keyof typeof MotorSpecificationDetailType];
