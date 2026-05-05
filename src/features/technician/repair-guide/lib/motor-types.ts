/**
 * Motor API type definitions — previously in @/services/api/types/motor-repair-guide.
 * Reconstructed from usage across the repair-guide module.
 */

export interface MotorContentListItemRaw {
  applicationId?: string;
  displayName?: string;
  description?: string;
  category?: string;
  qualifier?: string;
  links?: string | string[];
  documentCount?: number;
  mergedApplicationIds?: string[];
  [key: string]: unknown;
}

export interface MotorProcedureDetailRaw {
  displayName?: string;
  body?: string;
  html?: string;
  documents?: MotorWiringDocumentRaw[];
  [key: string]: unknown;
}

export interface MotorWiringDocumentRaw {
  document?: string;
  documentId?: string;
  title?: string;
  description?: string;
  type?: string;
  [key: string]: unknown;
}

export interface MotorBulletinDetailRaw {
  document?: string;
  documentId?: string;
  name?: string;
  title?: string;
  description?: string;
  type?: string;
  [key: string]: unknown;
}

export interface MotorSpecificationDetailRaw {
  specifications?: Array<{
    name?: string;
    value?: string;
    unit?: string;
    type?: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface MotorDefaultServiceSystemRaw {
  SystemName?: string;
  Links?: Array<{ Href?: string; Rel?: string }>;
  [key: string]: unknown;
}

export interface MotorGuideFilters {
  engineCode?: string;
  countryCode?: string;
  subModel?: string;
  [key: string]: string | undefined;
}

export interface MotorListQuery {
  vehicleId: string;
  filters?: MotorGuideFilters;
  [key: string]: unknown;
}

export interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

export interface MotorDefaultServicesResponse {
  Systems?: MotorDefaultServiceSystemRaw[];
  [key: string]: unknown;
}

export const MotorSpecificationDetailType = {
  FLUID: "fluid",
  CAPACITY: "capacity",
  SPECIFICATION: "specification",
  TORQUE: "torque",
} as const;
export type MotorSpecificationDetailType =
  (typeof MotorSpecificationDetailType)[keyof typeof MotorSpecificationDetailType];

// ── Motor Direct API types ──────────────────────────

export interface MotorDirectApiEnvelope<T = unknown> {
  Body?: T;
  body?: T;
  [key: string]: unknown;
}

export interface MotorDirectApplicationSummary {
  ApplicationID?: number;
  applicationId?: number;
  DisplayName?: string;
  displayName?: string;
  Description?: string;
  description?: string;
  Qualifier?: string;
  qualifier?: string;
  Category?: unknown;
  category?: unknown;
  categoryName?: string;
  Categories?: unknown[];
  categories?: unknown[];
  DocumentCount?: number;
  documentCount?: number;
  Links?: Array<{ Href?: string; href?: string; Rel?: string }>;
  links?: Array<{ Href?: string; href?: string; Rel?: string }>;
  [key: string]: unknown;
}

export interface MotorDirectSummariesBody {
  Applications?: MotorDirectApplicationSummary[];
  applications?: MotorDirectApplicationSummary[];
  [key: string]: unknown;
}

export interface MotorDirectProcedureDetailBody {
  Application?: Record<string, unknown>;
  application?: Record<string, unknown>;
  Applications?: Record<string, unknown>[];
  applications?: Record<string, unknown>[];
  [key: string]: unknown;
}

export interface MotorDirectImageBlob {
  image?: string;
  Image?: string;
  documentId?: string;
  DocumentID?: string | number;
  format?: string;
  Format?: string;
  [key: string]: unknown;
}

export interface MotorDirectImageDetailBody {
  images?: MotorDirectImageBlob[];
  Images?: MotorDirectImageBlob[];
  [key: string]: unknown;
}
