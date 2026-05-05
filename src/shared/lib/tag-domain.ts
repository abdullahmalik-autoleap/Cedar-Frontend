interface WorkboardEnhancedTag {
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

interface CustomerTagApi {
  _id: string;
  name: string;
  color?: string;
  type?: string;
  default?: boolean;
}

interface VehicleTagOption {
  _id: string;
  name: string;
  color?: string;
  type?: string;
  default?: boolean;
}

interface CatalogTagRecord {
  _id: string;
  name: string;
  type?: string;
  default?: boolean;
}

export const TagScope = {
  CATALOG: "catalog",
  CUSTOMER: "customer",
  PRIORITY: "priority",
  SERVICE: "service",
  VEHICLE: "vehicle",
  VEHICLE_COLOR: "vehicleColor",
  WORK_ORDER: "workOrder",
} as const;

export type TagScope = (typeof TagScope)[keyof typeof TagScope];

export const TagConcept = {
  OPERATIONAL: "operational",
  VISUAL_COLOR: "visualColor",
} as const;

export type TagConcept = (typeof TagConcept)[keyof typeof TagConcept];

export interface NormalizedTag {
  id: string;
  name: string;
  color?: string;
  scope: TagScope;
  concept: TagConcept;
  sortOrder?: number;
  isDefault?: boolean;
  isFavorite?: boolean;
  isActive?: boolean;
  lastUsedAt?: string;
  iconId?: string;
  iconName?: string;
  iconSvg?: string;
}

export interface TagChipItem {
  id: string;
  label: string;
  color?: string;
}

function normalizeScope(rawType: string | undefined, rawCategory: string | undefined): TagScope {
  const type = (rawType ?? "").trim().toLowerCase();
  const category = (rawCategory ?? "").trim().toLowerCase();

  if (type === "priority") return TagScope.PRIORITY;
  if (type === "customer") return TagScope.CUSTOMER;
  if (type === "vehicle") return TagScope.VEHICLE;
  if (type === "vehicle_color") return TagScope.VEHICLE_COLOR;
  if (type === "catalog") return TagScope.CATALOG;
  if (type === "appointment_color") return TagScope.VEHICLE_COLOR;
  if (category === "service") return TagScope.SERVICE;
  if (category === "custom") return TagScope.WORK_ORDER;
  return TagScope.SERVICE;
}

function normalizeConcept(scope: TagScope): TagConcept {
  if (scope === TagScope.VEHICLE_COLOR) return TagConcept.VISUAL_COLOR;
  return TagConcept.OPERATIONAL;
}

export function normalizeWorkboardTag(tag: WorkboardEnhancedTag): NormalizedTag {
  const scope = normalizeScope(tag.type, tag.tagCategory ?? tag.category);
  return {
    id: tag._id,
    name: tag.name,
    color: tag.color,
    scope,
    concept: normalizeConcept(scope),
    sortOrder: tag.order,
    isDefault: tag.default,
    isFavorite: tag.isFavorite,
    isActive: tag.isActive,
    lastUsedAt: tag.lastUsedAt,
    iconId: tag.iconId,
    iconName: tag.iconName,
    iconSvg: tag.icon,
  };
}

export function normalizeCustomerTag(tag: CustomerTagApi): NormalizedTag {
  const scope = normalizeScope(tag.type, undefined);
  return {
    id: tag._id,
    name: tag.name,
    color: tag.color,
    scope,
    concept: normalizeConcept(scope),
    isDefault: tag.default,
  };
}

export function normalizeVehicleTag(tag: VehicleTagOption): NormalizedTag {
  const scope = normalizeScope(tag.type, undefined);
  return {
    id: tag._id,
    name: tag.name,
    color: tag.color,
    scope,
    concept: normalizeConcept(scope),
    isDefault: tag.default,
  };
}

export function normalizeCatalogTag(tag: CatalogTagRecord): NormalizedTag {
  const scope = normalizeScope(tag.type, undefined);
  return {
    id: tag._id,
    name: tag.name,
    scope,
    concept: normalizeConcept(scope),
    isDefault: tag.default,
  };
}

export function compareTagsByName(a: NormalizedTag, b: NormalizedTag): number {
  return a.name.localeCompare(b.name);
}

export function compareTagsBySortThenName(a: NormalizedTag, b: NormalizedTag): number {
  const left = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
  const right = b.sortOrder ?? Number.MAX_SAFE_INTEGER;
  if (left !== right) return left - right;
  return compareTagsByName(a, b);
}

export function toTagChipItems(tags: NormalizedTag[]): TagChipItem[] {
  return tags.map((tag) => ({
    id: tag.id,
    label: tag.name,
    color: tag.color,
  }));
}

export interface WorkboardTagBuckets {
  customerTags: NormalizedTag[];
  priorityTags: NormalizedTag[];
  serviceTags: NormalizedTag[];
}

export function buildWorkboardTagBuckets(tags: WorkboardEnhancedTag[]): WorkboardTagBuckets {
  const priorityTags: NormalizedTag[] = [];
  const serviceTags: NormalizedTag[] = [];
  const customerTags: NormalizedTag[] = [];

  for (const rawTag of tags) {
    const tag = normalizeWorkboardTag(rawTag);
    if (tag.scope === TagScope.PRIORITY) {
      priorityTags.push(tag);
      continue;
    }
    if (tag.scope === TagScope.CUSTOMER) {
      customerTags.push(tag);
      continue;
    }
    serviceTags.push(tag);
  }

  priorityTags.sort(compareTagsBySortThenName);
  serviceTags.sort(compareTagsByName);
  customerTags.sort(compareTagsByName);

  return { priorityTags, serviceTags, customerTags };
}

