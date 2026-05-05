import type {
  TireAvailabilityChannel,
  TireConnectConnectionResponse,
  TireConnectInventoryDetailResponse,
  NormalizedTireRecord,
  TireInventory,
  TireInventoryWarehouse,
  TireConnectInventoryRecord,
  TireHubInventoryRecord,
  TireLookupRecord,
} from "./mock-types";

interface MergeTireResultsOptions {
  tireConnectDetailsById?: Record<string, TireConnectInventoryDetailResponse>;
  tireConnectConnection?: TireConnectConnectionResponse | null;
}

function normalizeText(value: unknown, fallback = ""): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }
  if (value != null && typeof value === "object" && "name" in value) {
    return normalizeText((value as { name: unknown }).name, fallback);
  }
  return fallback;
}

function toText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return normalizeText(value, fallback);
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function normalizeNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function pickBestChannel(
  inStore: TireAvailabilityChannel | null,
  connectedStores: TireAvailabilityChannel[],
  primarySupplier: TireAvailabilityChannel | null,
  otherSuppliers: TireAvailabilityChannel[]
): TireInventory["bestChannel"] {
  if (inStore && inStore.quantity > 0) return "inStore";
  if (connectedStores.some((row) => row.quantity > 0)) return "connectedStore";
  if (primarySupplier && primarySupplier.quantity > 0) return "primarySupplier";
  if (otherSuppliers.some((row) => row.quantity > 0)) return "otherSupplier";
  return "none";
}

function toIsoDate(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) return "";
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : "";
}

function deriveLeadTimeFromDelivery(value: unknown): string {
  const isoDate = toIsoDate(value);
  if (isoDate.length === 0) return "";

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const delivery = new Date(isoDate);
  delivery.setHours(0, 0, 0, 0);

  const dayDelta = Math.ceil((delivery.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
  if (dayDelta <= 2) return "UpToTwoDays";
  return "MoreThan3Days";
}

function deriveTireConnectLeadTime(
  deliveryDateTime: unknown,
  inStock: boolean,
  quantity: number
): string {
  const derivedFromDate = deriveLeadTimeFromDelivery(deliveryDateTime);
  if (derivedFromDate.length > 0) return derivedFromDate;

  if (inStock) return "UpToTwoDays";
  if (quantity > 0) return "MoreThan3Days";
  return "";
}

function chooseNearestLeadTime(warehouses: TireInventoryWarehouse[]): string {
  const leadTimes = warehouses.map((warehouse) => warehouse.leadTime).filter(Boolean);
  if (leadTimes.includes("UpToTwoDays")) return "UpToTwoDays";
  if (leadTimes.includes("MoreThan3Days")) return "MoreThan3Days";
  return leadTimes[0] ?? "";
}

function chooseNearestDistance(warehouses: TireInventoryWarehouse[]): number {
  const distances = warehouses
    .map((warehouse) => warehouse.distanceMiles)
    .filter((distance) => Number.isFinite(distance) && distance > 0);

  return distances.length > 0 ? Math.min(...distances) : 0;
}

function chooseEarliestDelivery(warehouses: TireInventoryWarehouse[]): string {
  const dates = warehouses
    .map((warehouse) => toIsoDate(warehouse.estimatedDelivery))
    .filter((value) => value.length > 0)
    .sort();

  return dates[0] ?? "";
}

function buildInventory(warehouses: TireInventoryWarehouse[], fallbackQuantity = 0): TireInventory {
  const inStore: TireAvailabilityChannel | null = null;
  const connectedStores: TireAvailabilityChannel[] = [];
  const primarySupplier: TireAvailabilityChannel | null = null;
  const otherSuppliers: TireAvailabilityChannel[] = [];
  const totalFromWarehouses = warehouses.reduce((sum, warehouse) => sum + warehouse.quantity, 0);
  const totalQuantity = totalFromWarehouses > 0 ? totalFromWarehouses : fallbackQuantity;

  return {
    totalQuantity,
    inStock: totalQuantity > 0,
    nearestLeadTime: chooseNearestLeadTime(warehouses),
    nearestDistanceMiles: chooseNearestDistance(warehouses),
    nearestDeliveryDate: chooseEarliestDelivery(warehouses),
    warehouses,
    inStore,
    connectedStores,
    primarySupplier,
    otherSuppliers,
    bestChannel: pickBestChannel(inStore, connectedStores, primarySupplier, otherSuppliers),
  };
}

function primarySupplierIds(connection: TireConnectConnectionResponse | null | undefined): Set<string> {
  const settings = connection?.settings;
  if (!settings || !Array.isArray(settings.supplierSettings)) return new Set<string>();

  const ids = new Set<string>();
  for (const item of settings.supplierSettings) {
    const supplierId = toText(item.id) || toText(item.supplier);
    const explicitlyPrimary =
      item.isPrimary === true ||
      item.markPrimary === true ||
      normalizeText(item.name).toLowerCase().includes("primary");
    if (supplierId && explicitlyPrimary) ids.add(supplierId.toLowerCase());
  }
  return ids;
}

function summarizeLocalInStore(detail: TireConnectInventoryDetailResponse | undefined): TireAvailabilityChannel | null {
  if (!detail || !Array.isArray(detail.localTires)) return null;

  let available = 0;
  const locationNames: string[] = [];
  for (const row of detail.localTires) {
    const stockDetails = Array.isArray(row.stockDetails) ? row.stockDetails : [];
    for (const stock of stockDetails) {
      available += normalizeNumber(stock.countAvailable);
    }
    const locations = Array.isArray(row.locations) ? row.locations : [];
    for (const location of locations) {
      const name = normalizeText(location.name);
      if (name) locationNames.push(name);
    }
  }

  if (available <= 0) return null;
  const uniqueNames = Array.from(new Set(locationNames));
  return {
    sourceType: "inStore",
    name: uniqueNames.length > 0 ? uniqueNames.join(", ") : "In Store",
    quantity: available,
    leadTime: "UpToTwoDays",
    estimatedDelivery: "",
  };
}

function summarizeTireConnectSuppliers(
  detail: TireConnectInventoryDetailResponse | undefined,
  primaryIds: Set<string>
): {
  primarySupplier: TireAvailabilityChannel | null;
  otherSuppliers: TireAvailabilityChannel[];
  connectedStores: TireAvailabilityChannel[];
} {
  if (!detail || !Array.isArray(detail.tire)) {
    return { primarySupplier: null, otherSuppliers: [], connectedStores: [] };
  }

  const otherSuppliers: TireAvailabilityChannel[] = [];
  const connectedStores: TireAvailabilityChannel[] = [];
  let primarySupplier: TireAvailabilityChannel | null = null;

  for (const tire of detail.tire) {
    const quantity = normalizeNumber(tire.quantity);
    const supplierId = normalizeText(tire.supplier?.name);
    const supplierName = normalizeText(tire.supplier?.nice_name) || supplierId || "Supplier";
    const estimatedDelivery = toText(tire.delivery_date_time);
    const leadTime = deriveLeadTimeFromDelivery(estimatedDelivery);

    if (quantity > 0) {
      const channel: TireAvailabilityChannel = {
        sourceType: primaryIds.has(supplierId.toLowerCase()) ? "primarySupplier" : "otherSupplier",
        name: supplierName,
        quantity,
        leadTime,
        estimatedDelivery,
        supplierId,
        supplierName,
      };
      if (channel.sourceType === "primarySupplier" && !primarySupplier) {
        primarySupplier = channel;
      } else {
        otherSuppliers.push(channel);
      }
    }

    const branches = Array.isArray(tire.branches) ? tire.branches : [];
    for (const branch of branches) {
      const branchQuantity = normalizeNumber(branch.quantity);
      if (branchQuantity <= 0) continue;
      connectedStores.push({
        sourceType: "connectedStore",
        name: normalizeText(branch.name) || normalizeText(branch.branch) || "Connected Store",
        quantity: branchQuantity,
        leadTime: deriveLeadTimeFromDelivery(branch.delivery_date_time),
        estimatedDelivery: toText(branch.delivery_date_time),
        supplierId,
        supplierName,
      });
    }
  }

  return { primarySupplier, otherSuppliers, connectedStores };
}

function normalizeTireHubWarehouses(record: TireHubInventoryRecord): TireInventoryWarehouse[] {
  if (!Array.isArray(record.itemAvailability)) return [];

  const warehouses: TireInventoryWarehouse[] = [];

  for (const availabilityBlock of record.itemAvailability) {
    if (availabilityBlock == null || typeof availabilityBlock !== "object") continue;
    const block = availabilityBlock as Record<string, unknown>;
    const blockLeadTime = toText(block.leadTime);
    const blockTotal = normalizeNumber(block.totalAvailable);
    const details = Array.isArray(block.details) ? block.details : [];

    if (details.length === 0 && blockTotal > 0) {
      warehouses.push({
        name: "Network",
        quantity: blockTotal,
        leadTime: blockLeadTime,
        distanceMiles: 0,
        estimatedDelivery: toText(block.estimatedDeliveryDate),
      });
      continue;
    }

    for (const detailEntry of details) {
      if (detailEntry == null || typeof detailEntry !== "object") continue;
      const detail = detailEntry as Record<string, unknown>;
      warehouses.push({
        name: toText(detail.warehouseName, "Warehouse"),
        quantity: normalizeNumber(detail.totalAvailable),
        leadTime: toText(detail.leadTime, blockLeadTime),
        distanceMiles: normalizeNumber(detail.approximateDistance),
        estimatedDelivery: toText(detail.estimatedDeliveryDate),
      });
    }
  }

  return warehouses.filter((warehouse) => warehouse.quantity > 0);
}

function normalizeTireConnectWarehouses(record: TireConnectInventoryRecord): TireInventoryWarehouse[] {
  if (!Array.isArray(record.stock)) return [];

  return record.stock
    .map((stockEntry) => {
      if (stockEntry == null || typeof stockEntry !== "object") return null;
      const stock = stockEntry as Record<string, unknown>;
      const quantity = normalizeNumber(stock.quantity);
      const inStock = typeof record.is_in_stock === "boolean" ? record.is_in_stock : quantity > 0;

      return {
        name: toText(stock.name) || toText(stock.branch) || "Supplier",
        quantity,
        leadTime: deriveTireConnectLeadTime(stock.delivery_date_time, inStock, quantity),
        distanceMiles: 0,
        estimatedDelivery: toText(stock.delivery_date_time),
      } satisfies TireInventoryWarehouse;
    })
    .filter((warehouse): warehouse is TireInventoryWarehouse => warehouse != null && warehouse.quantity > 0);
}

export function normalizeLocalRecord(record: TireLookupRecord): NormalizedTireRecord {
  const brand = normalizeText(record.brand, "Tire");
  const model = normalizeText(record.model);
  const title = normalizeText(record.title) || `${brand}${model ? ` ${model}` : ""}`.trim();
  const size = normalizeText(record.size) || normalizeText(record.tireSize) || "—";
  const season = normalizeText(record.seasonality) || normalizeText(record.season) || "Unknown";
  const quantity = normalizeNumber(record.count);
  const availability = normalizeText(record.availability);
  const inventory = buildInventory([], quantity);

  return {
    sourceId:
      normalizeText(record._id) || normalizeText(record.title) || normalizeText(record.name) || JSON.stringify(record),
    source: "local",
    brand,
    model,
    title,
    size,
    season,
    speedRating: normalizeText(record.speedRating),
    loadIndex: toText(record.loadIndex),
    price: normalizeNumber(record.price),
    cost: normalizeNumber(record.cost),
    image: normalizeText(record.image),
    availability,
    inventory: {
      ...inventory,
      inStock: quantity > 0 || availability.length > 0,
      inStore:
        quantity > 0
          ? {
              sourceType: "inStore",
              name: "In Store",
              quantity,
              leadTime: "UpToTwoDays",
              estimatedDelivery: "",
            }
          : null,
      bestChannel: quantity > 0 ? "inStore" : inventory.bestChannel,
    },
    warranty: normalizeText(record.warranty),
    originalRecord: record,
  };
}

export function normalizeTireHubRecord(record: TireHubInventoryRecord): NormalizedTireRecord {
  const brand = normalizeText(record.brand, "Tire");
  const model = normalizeText(record.model);
  const title = `${brand}${model ? ` ${model}` : ""}`.trim();
  const size = normalizeText(record.tireSize, "—");
  const season = normalizeText(record.season, "Unknown");
  const warehouses = normalizeTireHubWarehouses(record);
  const inventory = buildInventory(warehouses);
  const availability = inventory.inStock ? "available" : "";

  return {
    sourceId: normalizeText(record.itemId) || `${brand}:${model}:${size}`,
    source: "tireHub",
    brand,
    model,
    title,
    size,
    season,
    speedRating: normalizeText(record.speedRating),
    loadIndex: toText(record.loadIndex),
    price: normalizeNumber(record.basePrice) || normalizeNumber(record.listPrice),
    cost: normalizeNumber(record.basePrice),
    image: normalizeText(record.ecommerceImageUrl),
    availability,
    inventory: {
      ...inventory,
      connectedStores: warehouses.map((warehouse) => ({
        sourceType: "connectedStore",
        name: warehouse.name,
        quantity: warehouse.quantity,
        leadTime: warehouse.leadTime,
        estimatedDelivery: warehouse.estimatedDelivery,
      })),
      bestChannel: warehouses.length > 0 ? "connectedStore" : inventory.bestChannel,
    },
    partNumber: normalizeText(record.numericItemId) || normalizeText(record.itemId),
    warranty: toText(record.warrantyMiles),
    originalRecord: record,
  };
}

export function normalizeTireConnectRecord(
  record: TireConnectInventoryRecord,
  detailById: Record<string, TireConnectInventoryDetailResponse>,
  connection: TireConnectConnectionResponse | null | undefined
): NormalizedTireRecord {
  const brand = normalizeText(record.brand, "Tire");
  const model = normalizeText(record.model);
  const title = `${brand}${model ? ` ${model}` : ""}`.trim();
  const size = normalizeText(record.size, "—");
  const season = normalizeText(record.season, "Unknown");
  const quantity = normalizeNumber(record.quantity);
  const warehouses = normalizeTireConnectWarehouses(record);
  const detail = detailById[normalizeText(record.id)];
  const primaryIds = primarySupplierIds(connection);
  const inStore = summarizeLocalInStore(detail);
  const supplierSummary = summarizeTireConnectSuppliers(detail, primaryIds);
  const stockSupplierId = normalizeText((record.stock?.[0] as Record<string, unknown> | undefined)?.stockSupplier).toLowerCase();

  const inventory = buildInventory(warehouses, quantity);
  const inStock = typeof record.is_in_stock === "boolean" ? record.is_in_stock : inventory.inStock;
  const availability = inStock ? "available" : "";

  const fallbackSupplier: TireAvailabilityChannel | null =
    quantity > 0
      ? {
          sourceType: primaryIds.has(stockSupplierId) ? "primarySupplier" : "otherSupplier",
          name: normalizeText((record.stock?.[0] as Record<string, unknown> | undefined)?.name, "Supplier"),
          quantity,
          leadTime: inventory.nearestLeadTime,
          estimatedDelivery: inventory.nearestDeliveryDate,
          supplierId: stockSupplierId,
          supplierName: normalizeText((record.stock?.[0] as Record<string, unknown> | undefined)?.name, "Supplier"),
        }
      : null;

  return {
    sourceId: normalizeText(record.id) || `${brand}:${model}:${size}`,
    source: "tireConnect",
    brand,
    model,
    title,
    size,
    season,
    speedRating: normalizeText(record.speed_rating),
    loadIndex: toText(record.load_index),
    price: normalizeNumber(record.price),
    cost: normalizeNumber(record.cost),
    image: normalizeText(record.image),
    availability,
    inventory: {
      ...inventory,
      inStock,
      totalQuantity: quantity > 0 ? quantity : inventory.totalQuantity,
      inStore,
      primarySupplier:
        supplierSummary.primarySupplier ??
        (fallbackSupplier?.sourceType === "primarySupplier" ? fallbackSupplier : null),
      otherSuppliers:
        supplierSummary.otherSuppliers.length > 0
          ? supplierSummary.otherSuppliers
          : fallbackSupplier && fallbackSupplier.sourceType === "otherSupplier"
            ? [fallbackSupplier]
            : [],
      connectedStores: supplierSummary.connectedStores,
      bestChannel: pickBestChannel(
        inStore,
        supplierSummary.connectedStores,
        supplierSummary.primarySupplier ??
          (fallbackSupplier?.sourceType === "primarySupplier" ? fallbackSupplier : null),
        supplierSummary.otherSuppliers.length > 0
          ? supplierSummary.otherSuppliers
          : fallbackSupplier && fallbackSupplier.sourceType === "otherSupplier"
            ? [fallbackSupplier]
            : []
      ),
    },
    partNumber: normalizeText(record.part_number),
    warranty: toText(record.mileage_rating),
    originalRecord: record,
  };
}

export function mergeAndDeduplicateResults(
  localRecords: TireLookupRecord[],
  tireHubRecords: TireHubInventoryRecord[],
  tireConnectRecords: TireConnectInventoryRecord[],
  options: MergeTireResultsOptions = {}
): NormalizedTireRecord[] {
  const tireConnectDetailsById = options.tireConnectDetailsById ?? {};
  const tireConnectConnection = options.tireConnectConnection ?? null;

  const merged = [
    ...localRecords.map(normalizeLocalRecord),
    ...tireHubRecords.map(normalizeTireHubRecord),
    ...tireConnectRecords.map((record) =>
      normalizeTireConnectRecord(record, tireConnectDetailsById, tireConnectConnection)
    ),
  ];

  const deduped = new Map<string, NormalizedTireRecord>();
  for (const record of merged) {
    const key = `${record.source}:${record.sourceId}`;
    if (!deduped.has(key)) deduped.set(key, record);
  }

  return Array.from(deduped.values()).sort((a, b) => a.price - b.price);
}
