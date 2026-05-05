import type { TechJobVehicle, VehicleDetail } from "../../types";

import type { MotorGuideFilters } from "./motor-types";

/**
 * Motor `/motors/*` list APIs expect the **Motor catalog / base vehicle id**, not the shop
 * `vehicles` collection `_id`. Never use the shop Mongo `_id` as the Motor id.
 */
const CATALOG_ID_KEYS = [
  "motorVehicleId",
  "vehicleBaseId",
  "baseVehicleId",
  "baseVehicleID",
  "BaseVehicleID",
  "BaseVehicleId",
  "motorBaseVehicleId",
  "catalogVehicleId",
  "motorCatalogVehicleId",
  "MOTORVehicleId",
  "motor_vehicle_id",
  "vehicle_base_id",
  "base_vehicle_id",
  "basevehicleId",
  "motorId",
  "MotorVehicleId",
] as const;

const ENGINE_ID_KEYS = ["EngineID", "engineId", "engineID"] as const;
const COUNTRY_ID_KEYS = ["CountryID", "countryId", "countryID"] as const;
const SUBMODEL_ID_KEYS = [
  "SubModelID",
  "subModelId",
  "submodelId",
] as const;

const GROUP_ID_KEYS = ["GroupID", "groupId", "groupID"] as const;

/** Avoid descending into large / unrelated subtrees */
const SKIP_DESCENT_KEYS = new Set([
  "ODM",
  "items",
  "records",
  "services",
  "tags",
  "history",
  "timeLogs",
  "privileges",
  "commissionTech",
  "commissionAdvisor",
  "customer",
  "customers",
  "contacts",
  "createdBy",
  "updatedBy",
  "estimate",
  "estimates",
  "transferHistory",
]);

/** Vehicle payloads often stash Motor/VCDB blobs here as JSON strings or object arrays. */
const JSON_CONTAINER_KEYS = new Set([
  "apiResponse",
  "vcDbApiResponse",
  "motorApiResponse",
]);

const MAX_ARRAY_SCAN = 32;

function tryParseJsonContainer(value: unknown): unknown {
  if (typeof value !== "string") return undefined;
  const t = value.trim();
  if (t.length === 0 || (t[0] !== "{" && t[0] !== "[")) return undefined;
  try {
    return JSON.parse(t) as unknown;
  } catch {
    return undefined;
  }
}

function normalizeCatalogCandidate(
  value: unknown,
  rejectIfMatchesShopId: string | undefined
): string | undefined {
  if (value === null || value === undefined) return undefined;
  const s = String(value).trim();
  if (s.length === 0) return undefined;
  if (
    rejectIfMatchesShopId !== undefined &&
    rejectIfMatchesShopId.length > 0 &&
    s === rejectIfMatchesShopId
  ) {
    return undefined;
  }
  return s;
}

function normalizeIdCandidate(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  const s = String(value).trim();
  return s.length > 0 ? s : undefined;
}

function motorCatalogIdFromObject(
  node: unknown,
  shopVehicleMongoId: string | undefined,
  depth: number
): string | undefined {
  if (node == null || depth > 10) return undefined;
  if (typeof node !== "object") return undefined;
  if (Array.isArray(node)) return undefined;

  const o = node as Record<string, unknown>;

  for (const key of CATALOG_ID_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(o, key)) continue;
    const got = normalizeCatalogCandidate(o[key], shopVehicleMongoId);
    if (got) return got;
  }

  for (const [k, v] of Object.entries(o)) {
    if (SKIP_DESCENT_KEYS.has(k)) continue;

    if (JSON_CONTAINER_KEYS.has(k) && typeof v === "string") {
      const parsed = tryParseJsonContainer(v);
      if (parsed != null) {
        const found = motorCatalogIdFromObject(parsed, shopVehicleMongoId, depth + 1);
        if (found) return found;
      }
    }

    if (v == null || typeof v !== "object") continue;
    if (Array.isArray(v)) {
      const cap = Math.min(v.length, MAX_ARRAY_SCAN);
      for (let i = 0; i < cap; i++) {
        const found = motorCatalogIdFromObject(v[i], shopVehicleMongoId, depth + 1);
        if (found) return found;
      }
      continue;
    }
    const found = motorCatalogIdFromObject(v, shopVehicleMongoId, depth + 1);
    if (found) return found;
  }

  return undefined;
}

/**
 * Resolve Motor catalog vehicle id from one or more API payloads (vehicle detail,
 * embedded job vehicle, etc.). `shopVehicleMongoId` is used to reject bogus ids
 * that echo the shop record `_id`.
 */
export function motorCatalogVehicleIdFromSources(
  shopVehicleMongoId: string | undefined,
  ...sources: unknown[]
): string | undefined {
  for (const src of sources) {
    if (Array.isArray(src)) {
      const cap = Math.min(src.length, MAX_ARRAY_SCAN);
      for (let i = 0; i < cap; i++) {
        const id = motorCatalogIdFromObject(src[i], shopVehicleMongoId, 0);
        if (id) return id;
      }
      continue;
    }
    const id = motorCatalogIdFromObject(src, shopVehicleMongoId, 0);
    if (id) return id;
  }
  return undefined;
}

export function motorCatalogVehicleIdFromDetail(
  vehicle: VehicleDetail | undefined
): string | undefined {
  if (!vehicle) return undefined;
  const shopId =
    typeof vehicle._id === "string" && vehicle._id.length > 0
      ? vehicle._id.trim()
      : undefined;
  return motorCatalogVehicleIdFromSources(shopId, vehicle);
}

function pickFirstId(
  source: unknown,
  keys: readonly string[],
  depth: number
): string | undefined {
  if (source == null || depth > 10) return undefined;

  if (Array.isArray(source)) {
    const cap = Math.min(source.length, MAX_ARRAY_SCAN);
    for (let i = 0; i < cap; i++) {
      const found = pickFirstId(source[i], keys, depth + 1);
      if (found) return found;
    }
    return undefined;
  }

  if (typeof source !== "object") return undefined;

  const o = source as Record<string, unknown>;
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(o, key)) continue;
    const id = normalizeIdCandidate(o[key]);
    if (id) return id;
  }

  for (const [k, v] of Object.entries(o)) {
    if (SKIP_DESCENT_KEYS.has(k)) continue;
    if (JSON_CONTAINER_KEYS.has(k) && typeof v === "string") {
      const parsed = tryParseJsonContainer(v);
      if (parsed != null) {
        const found = pickFirstId(parsed, keys, depth + 1);
        if (found) return found;
      }
    }

    const found = pickFirstId(v, keys, depth + 1);
    if (found) return found;
  }

  return undefined;
}

export function motorGuideFiltersFromSources(
  ...sources: unknown[]
): MotorGuideFilters | undefined {
  let EN: string | undefined;
  let CO: string | undefined;
  let SM: string | undefined;
  let GroupID: string | undefined;

  for (const src of sources) {
    EN ||= pickFirstId(src, ENGINE_ID_KEYS, 0);
    CO ||= pickFirstId(src, COUNTRY_ID_KEYS, 0);
    SM ||= pickFirstId(src, SUBMODEL_ID_KEYS, 0);
    GroupID ||= pickFirstId(src, GROUP_ID_KEYS, 0);
    if (EN && CO && SM) {
      return GroupID ? { EN, CO, SM, GroupID } : { EN, CO, SM };
    }
  }

  return undefined;
}

/** Populated `vehicleId` on tech job payloads may include Motor fields not on `GET /vehicles/:id`. */
export function motorSourceObjectsFromJobVehicle(
  jobVehicle: TechJobVehicle | undefined
): unknown[] {
  const vid = jobVehicle?.vehicleId;
  if (vid != null && typeof vid === "object" && !Array.isArray(vid)) {
    return [vid];
  }
  return [];
}
