// ── Inspection ─────────────────────────────────────────────────

export interface InspectionCondition {
  cannedNotes: string[];
  cannedNotesFR?: Array<string | null>;
  isSelected: boolean;
  _id: string;
  name: string;
}

export interface InspectionMeasurementNote {
  _id: string;
  text: string;
}

export interface InspectionMeasurement {
  name: string;
  notes: InspectionMeasurementNote[];
}

export interface InspectionItem {
  _id?: string;
  itemId: string;
  title: string;
  titleFR?: string;
  colorIndex: InspectionColor;
  notes: string;
  notesCreatedAt?: string;
  isInActive?: boolean;
  isRequired?: boolean;
  isMediaRequired?: boolean;
  conditions: InspectionCondition[];
  attachments: Array<{ url: string; name?: string; type?: string }>;
  measurement: Array<{ name: string; value: number; unit: string; id: string }>;
  measurementSection: InspectionMeasurement[];
}

export interface InspectionCategory {
  _id?: string;
  categoryId: string;
  title: string;
  status?: "new" | "inprogress" | "completed";
  iconUrl?: string;
  inspectionItems: InspectionItem[];
}

export interface InspectionDetail {
  _id: string;
  inspectionId?: string;
  shopId?: string;
  title: string;
  titleFR?: string;
  status: "todo" | "inProgress" | "completed" | "new" | "inprogress";
  inspectionStatus?: string;
  estimateId: Record<string, unknown>;
  serviceId?: string;
  isAlCertified?: boolean;
  isTireStorageInspection?: boolean;
  overviewImgsRequired?: boolean;
  mediaForYRItems?: boolean;
  category: InspectionCategory[];
  techs?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export const InspectionColor = {
  NOT_INSPECTED: -1,
  GOOD: 0,
  CAUTION: 1,
  IMMEDIATE: 2,
} as const;
export type InspectionColor =
  (typeof InspectionColor)[keyof typeof InspectionColor];
