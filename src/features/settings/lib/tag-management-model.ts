import type { PriorityTag } from "@/features/technician/types";
import {
  type TagConcept,
  type TagScope,
  normalizeCatalogTag,
  normalizeCustomerTag,
  normalizeVehicleTag,
  normalizeWorkboardTag,
} from "@/shared/lib/tag-domain";

// Inline API type definitions

export interface WorkboardEnhancedTag {
  _id: string;
  name: string;
  color?: string;
  type?: string;
  tagCategory?: string;
  category?: string;
  order?: number;
  default?: boolean;
  isFavorite?: boolean;
  isActive?: boolean;
  lastUsedAt?: string;
  iconId?: string;
  iconName?: string;
  icon?: string;
}

export interface CustomerTagApi {
  _id: string;
  name: string;
  color?: string;
  type?: string;
  default?: boolean;
}

export interface VehicleTagOption {
  _id: string;
  name: string;
  color?: string;
  type?: string;
  default?: boolean;
}

export interface CatalogTagRecord {
  _id: string;
  name: string;
  type?: string;
  default?: boolean;
}

export interface AppointmentColor {
  _id: string;
  label: string;
  value: string;
}

export const TagManagementFamily = {
  WORKBOARD: "workboard",
  CUSTOMER: "customer",
  VEHICLE: "vehicle",
  CATALOG: "catalog",
  PRIORITY: "priority",
  APPOINTMENT_COLOR: "appointmentColor",
} as const;

export type TagManagementFamily = (typeof TagManagementFamily)[keyof typeof TagManagementFamily];

export interface TagManagementCapabilities {
  canArchive: boolean;
  canColorize: boolean;
  canFavorite: boolean;
}

export interface TagManagementRow {
  id: string;
  name: string;
  color?: string;
  family: TagManagementFamily;
  scope: TagScope;
  concept: TagConcept;
  isDefault: boolean;
  isFavorite: boolean;
  isActive: boolean;
  sortOrder?: number;
  lastUsedAt?: string;
  iconName?: string;
  iconSvg?: string;
  capabilities: TagManagementCapabilities;
}

const DEFAULT_CAPABILITIES: TagManagementCapabilities = {
  canArchive: true,
  canColorize: true,
  canFavorite: false,
};

const FAMILY_CAPABILITIES: Record<TagManagementFamily, TagManagementCapabilities> = {
  [TagManagementFamily.WORKBOARD]: { canArchive: true, canColorize: true, canFavorite: true },
  [TagManagementFamily.CUSTOMER]: { canArchive: true, canColorize: true, canFavorite: false },
  [TagManagementFamily.VEHICLE]: { canArchive: true, canColorize: true, canFavorite: false },
  [TagManagementFamily.CATALOG]: { canArchive: true, canColorize: false, canFavorite: false },
  [TagManagementFamily.PRIORITY]: { canArchive: true, canColorize: true, canFavorite: false },
  [TagManagementFamily.APPOINTMENT_COLOR]: { canArchive: false, canColorize: true, canFavorite: false },
};

const FAMILY_SORT_ORDER: Record<TagManagementFamily, number> = {
  [TagManagementFamily.WORKBOARD]: 1,
  [TagManagementFamily.CUSTOMER]: 2,
  [TagManagementFamily.VEHICLE]: 3,
  [TagManagementFamily.CATALOG]: 4,
  [TagManagementFamily.PRIORITY]: 5,
  [TagManagementFamily.APPOINTMENT_COLOR]: 6,
};

function sortRows(rows: TagManagementRow[]): TagManagementRow[] {
  return [...rows].sort((left, right) => {
    const leftOrder = FAMILY_SORT_ORDER[left.family];
    const rightOrder = FAMILY_SORT_ORDER[right.family];
    if (leftOrder !== rightOrder) {
      return leftOrder - rightOrder;
    }
    const leftSort = left.sortOrder ?? Number.MAX_SAFE_INTEGER;
    const rightSort = right.sortOrder ?? Number.MAX_SAFE_INTEGER;
    if (leftSort !== rightSort) {
      return leftSort - rightSort;
    }
    return left.name.localeCompare(right.name);
  });
}

export function buildTagManagementRows(input: {
  workboardTags: WorkboardEnhancedTag[];
  customerTags: CustomerTagApi[];
  vehicleTags: VehicleTagOption[];
  catalogTags: CatalogTagRecord[];
  priorityTags: PriorityTag[];
  appointmentColors: AppointmentColor[];
}): TagManagementRow[] {
  const rows: TagManagementRow[] = [];

  for (const tag of input.workboardTags) {
    const normalized = normalizeWorkboardTag(tag);
    rows.push({
      id: normalized.id,
      name: normalized.name,
      color: normalized.color,
      family: TagManagementFamily.WORKBOARD,
      scope: normalized.scope,
      concept: normalized.concept,
      isDefault: normalized.isDefault ?? false,
      isFavorite: normalized.isFavorite ?? false,
      isActive: normalized.isActive ?? true,
      sortOrder: normalized.sortOrder,
      lastUsedAt: normalized.lastUsedAt,
      iconName: normalized.iconName,
      iconSvg: normalized.iconSvg,
      capabilities: {
        ...DEFAULT_CAPABILITIES,
        canFavorite: true,
      },
    });
  }

  for (const tag of input.customerTags) {
    const normalized = normalizeCustomerTag(tag);
    rows.push({
      id: normalized.id,
      name: normalized.name,
      color: normalized.color,
      family: TagManagementFamily.CUSTOMER,
      scope: normalized.scope,
      concept: normalized.concept,
      isDefault: normalized.isDefault ?? false,
      isFavorite: false,
      isActive: true,
      capabilities: DEFAULT_CAPABILITIES,
    });
  }

  for (const tag of input.vehicleTags) {
    const normalized = normalizeVehicleTag(tag);
    rows.push({
      id: normalized.id,
      name: normalized.name,
      color: normalized.color,
      family: TagManagementFamily.VEHICLE,
      scope: normalized.scope,
      concept: normalized.concept,
      isDefault: normalized.isDefault ?? false,
      isFavorite: false,
      isActive: true,
      capabilities: DEFAULT_CAPABILITIES,
    });
  }

  for (const tag of input.catalogTags) {
    const normalized = normalizeCatalogTag(tag);
    rows.push({
      id: normalized.id,
      name: normalized.name,
      family: TagManagementFamily.CATALOG,
      scope: normalized.scope,
      concept: normalized.concept,
      isDefault: normalized.isDefault ?? false,
      isFavorite: false,
      isActive: true,
      capabilities: {
        ...DEFAULT_CAPABILITIES,
        canColorize: false,
      },
    });
  }

  for (const tag of input.priorityTags) {
    rows.push({
      id: tag._id,
      name: tag.name,
      color: tag.color,
      family: TagManagementFamily.PRIORITY,
      scope: "priority",
      concept: "operational",
      isDefault: false,
      isFavorite: false,
      isActive: true,
      sortOrder: tag.order,
      capabilities: DEFAULT_CAPABILITIES,
    });
  }

  for (const tag of input.appointmentColors) {
    rows.push({
      id: tag._id,
      name: tag.label,
      color: tag.value,
      family: TagManagementFamily.APPOINTMENT_COLOR,
      scope: "vehicleColor",
      concept: "visualColor",
      isDefault: false,
      isFavorite: false,
      isActive: true,
      capabilities: {
        canArchive: false,
        canColorize: true,
        canFavorite: false,
      },
    });
  }

  return sortRows(rows);
}

export function getFamilyLabelKey(family: TagManagementFamily): string {
  if (family === TagManagementFamily.WORKBOARD) return "family.workboard";
  if (family === TagManagementFamily.CUSTOMER) return "family.customer";
  if (family === TagManagementFamily.VEHICLE) return "family.vehicle";
  if (family === TagManagementFamily.CATALOG) return "family.catalog";
  if (family === TagManagementFamily.PRIORITY) return "family.priority";
  return "family.appointmentColor";
}

export function getFamilyCapabilities(family: TagManagementFamily): TagManagementCapabilities {
  return FAMILY_CAPABILITIES[family];
}
