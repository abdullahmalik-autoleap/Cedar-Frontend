export interface MotorDirectApiEnvelope<T = unknown> {
  status: string;
  data: T;
  message?: string;
}

export interface MotorDirectApplicationSummary {
  id: string;
  title: string;
  systemId?: string;
  category?: string;
}

export interface MotorDirectImageBlob {
  id: string;
  url: string;
  mimeType?: string;
  width?: number;
  height?: number;
}

export interface MotorDirectImageDetailBody {
  images: MotorDirectImageBlob[];
  title?: string;
  description?: string;
}

export interface MotorDirectProcedureDetailBody {
  procedureId: string;
  title: string;
  steps: Array<{ stepNumber: number; instruction: string; imageUrl?: string }>;
  notes?: string;
}

export interface MotorDirectSummariesBody {
  summaries: MotorDirectApplicationSummary[];
  total: number;
}
