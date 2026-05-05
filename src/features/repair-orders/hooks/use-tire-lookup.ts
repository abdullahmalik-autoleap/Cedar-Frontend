"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  getTireConnectConnection,
  getTireConnectInventoryDetail,
  getQtqAddOnServices,
  getTireLookupSizes,
  searchTireConnectInventory,
  searchTireHubInventory,
  searchTireLookupResults,
} from "../lib/mock-api";
import type {
  CustomerVehicleDetail,
  TireCatalogSource,
  TireConnectInventoryDetailResponse,
  TireConnectInventoryParams,
  TireHubInventoryParams,
  TireLookupSearchParams,
  TireLookupSizeOption,
  TireLookupSizesParams,
  TireLookupVehicleParams,
} from "../lib/mock-types";
import { tireLookupKeys } from "../lib/mock-query-keys";

import { mergeAndDeduplicateResults } from "../lib/normalize-tire-records";

export interface TireLookupSearchFilters {
  brand?: string;
  season?: string;
  speedRating?: string;
  loadIndex?: string;
}

interface UseTireLookupArgs {
  open: boolean;
  companyId: string | null;
  shopId: string | null;
  vehicle: CustomerVehicleDetail | null;
  selectedSize: TireLookupSizeOption | null;
  enabledSources: TireCatalogSource[];
  page: number;
}

function readString(input: unknown): string | null {
  if (typeof input === "number" && Number.isFinite(input)) return String(input);
  if (typeof input !== "string") return null;
  const value = input.trim();
  return value.length > 0 ? value : null;
}

function readVehicleKey(vehicle: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = readString(vehicle[key]);
    if (value) return value;
  }
  return null;
}

export function resolveTireLookupVehicleParams(
  vehicle: CustomerVehicleDetail | null
): TireLookupVehicleParams | null {
  if (!vehicle) return null;
  const source = vehicle as Record<string, unknown>;
  const apiResp = (source.apiResponse ?? {}) as Record<string, unknown>;
  const vcdbResp = (source.vcDbApiResponse ?? {}) as Record<string, unknown>;

  const vehicleBaseId =
    readVehicleKey(source, ["vehicleBaseId", "baseVehicleId"]) ??
    readVehicleKey(apiResp, ["BaseVehicleID", "baseVehicleId"]) ??
    readVehicleKey(vcdbResp, ["basevehicleId", "baseVehicleId"]);

  const EN =
    readVehicleKey(source, ["EN"]) ??
    readVehicleKey(apiResp, ["EngineID"]) ??
    readVehicleKey(vcdbResp, ["engineConfigId"]);

  const CO =
    readVehicleKey(source, ["CO"]) ??
    readVehicleKey(apiResp, ["CountryID"]) ??
    readVehicleKey(vcdbResp, ["countryId"]);

  const SM =
    readVehicleKey(source, ["SM"]) ??
    readVehicleKey(apiResp, ["SubModelID"]) ??
    readVehicleKey(vcdbResp, ["subModelId", "submodelId"]);

  const year = readString(source.year) ?? (typeof source.year === "number" ? String(source.year) : "");
  const make = readString(source.make) ?? "";
  const model = readString(source.model) ?? "";
  const engine = readString(source.engine) ?? "";
  const name = [year, make, model, engine].filter(Boolean).join(" ").trim();

  if (!vehicleBaseId || !EN || !CO || !SM || !name) return null;

  return {
    vehicleBaseId,
    EN,
    CO,
    SM,
    name,
  };
}

export function useTireLookup({
  open,
  companyId,
  shopId,
  vehicle,
  selectedSize,
  enabledSources,
  page,
}: UseTireLookupArgs) {
  const vehicleParams = useMemo(() => resolveTireLookupVehicleParams(vehicle), [vehicle]);
  const sourceSet = useMemo(() => new Set(enabledSources), [enabledSources]);

  const sizeParams = useMemo<TireLookupSizesParams | null>(() => {
    if (!vehicleParams) return null;
    return {
      ...vehicleParams,
      fetchSizes: true,
      fetchTireHubWareHouses: true,
      availability: "local_or_other",
    };
  }, [vehicleParams]);

  const searchParams = useMemo<TireLookupSearchParams | null>(() => {
    if (!vehicleParams || !selectedSize) return null;
    return {
      ...vehicleParams,
      fetchSizes: false,
      sizes: selectedSize.tireSize,
      fetchQTQData: true,
      tireWidth: selectedSize.tireWidth,
      tireProfile: selectedSize.tireProfile,
      tireSize: selectedSize.tireSize,
      limit: 15,
      page,
      availability: "local_or_other",
      fetchFilterOptions: true,
    };
  }, [page, selectedSize, vehicleParams]);

  const tireHubSearchParams = useMemo<TireHubInventoryParams | null>(() => {
    if (!selectedSize) return null;
    return {
      tireSize: selectedSize.tireSize,
      tireWidth: selectedSize.tireWidth,
      tireProfile: selectedSize.tireProfile,
      brand: "",
      leadTime: "",
      loadIndex: "",
      orderBy: "",
      speedRating: "",
      availability: "",
      warehouses: "",
      pageSize: 13,
      pageNumber: page,
      inventoryType: "inventoryByLeadTime",
      fetchQTQData: true,
    };
  }, [page, selectedSize]);

  const tireConnectSearchParams = useMemo<TireConnectInventoryParams | null>(() => {
    if (!selectedSize) return null;
    return {
      tireSize: selectedSize.tireSize,
      tireWidth: selectedSize.tireWidth,
      tireProfile: selectedSize.tireProfile,
      brands: "",
      loadIndex: "",
      speedRating: "",
      season: "",
      orderBy: "",
      availability: "primary",
      pageSize: 13,
      pageNumber: page,
      inventoryType: "inventoryByLeadTime",
      isFiltersNeeded: true,
      fetchQTQData: false,
      qty: 4,
    };
  }, [page, selectedSize]);

  const sizesQuery = useQuery({
    queryKey: sizeParams
      ? tireLookupKeys.sizesQuery(sizeParams, companyId, shopId)
      : [...tireLookupKeys.sizes(), "missingVehicle", companyId, shopId],
    queryFn: () => {
      if (!sizeParams) throw new Error("Vehicle mapping is incomplete for tire lookup.");
      return getTireLookupSizes(sizeParams, companyId, shopId);
    },
    enabled: open && sizeParams != null && companyId != null && shopId != null,
  });

  const searchQuery = useQuery({
    queryKey: searchParams
      ? tireLookupKeys.searchQuery(searchParams, companyId, shopId)
      : [...tireLookupKeys.search(), "idle", companyId, shopId],
    queryFn: () => {
      if (!searchParams) throw new Error("Select a tire size to search.");
      return searchTireLookupResults(searchParams, companyId, shopId);
    },
    enabled:
      open &&
      searchParams != null &&
      companyId != null &&
      shopId != null &&
      sourceSet.has("local"),
  });

  const tireHubQuery = useQuery({
    queryKey: tireHubSearchParams
      ? tireLookupKeys.tireHubInventoryQuery(tireHubSearchParams, companyId, shopId)
      : [...tireLookupKeys.tireHubInventory(), "idle", companyId, shopId],
    queryFn: () => {
      if (!tireHubSearchParams) throw new Error("Select a tire size to search TireHub.");
      return searchTireHubInventory(tireHubSearchParams, companyId, shopId);
    },
    enabled:
      open &&
      tireHubSearchParams != null &&
      companyId != null &&
      shopId != null &&
      sourceSet.has("tireHub"),
  });

  const tireConnectQuery = useQuery({
    queryKey: tireConnectSearchParams
      ? tireLookupKeys.tireConnectInventoryQuery(tireConnectSearchParams, companyId, shopId)
      : [...tireLookupKeys.tireConnectInventory(), "idle", companyId, shopId],
    queryFn: () => {
      if (!tireConnectSearchParams) throw new Error("Select a tire size to search TireConnect.");
      return searchTireConnectInventory(tireConnectSearchParams, companyId, shopId);
    },
    enabled:
      open &&
      tireConnectSearchParams != null &&
      companyId != null &&
      shopId != null &&
      sourceSet.has("tireConnect"),
  });

  const addOnServicesQuery = useQuery({
    queryKey: tireLookupKeys.addOnServicesQuery(companyId, shopId),
    queryFn: () => getQtqAddOnServices(companyId, shopId),
    enabled: open && companyId != null && shopId != null,
  });

  const tireConnectTopIds = useMemo(
    () =>
      (tireConnectQuery.data?.tires ?? [])
        .map((record) => String(record.id ?? "").trim())
        .filter((id) => id.length > 0)
        .slice(0, 12),
    [tireConnectQuery.data?.tires]
  );

  const tireConnectDetailsQuery = useQuery({
    queryKey: tireLookupKeys.tireConnectDetailQuery(tireConnectTopIds, companyId, shopId),
    queryFn: async () => {
      const pairs = await Promise.all(
        tireConnectTopIds.map(async (id) => {
          const envelope = await getTireConnectInventoryDetail(
            id,
            { availability: "primary", qty: 4 },
            companyId,
            shopId
          );
          return [id, envelope.response ?? {}] as const;
        })
      );

      return Object.fromEntries(pairs) as Record<string, TireConnectInventoryDetailResponse>;
    },
    enabled:
      open &&
      tireConnectTopIds.length > 0 &&
      companyId != null &&
      shopId != null &&
      sourceSet.has("tireConnect"),
  });

  const tireConnectConnectionQuery = useQuery({
    queryKey: tireLookupKeys.tireConnectConnectionQuery(companyId, shopId),
    queryFn: () => getTireConnectConnection(companyId, shopId),
    enabled: open && companyId != null && shopId != null && sourceSet.has("tireConnect"),
  });

  const normalizedRecords = useMemo(() => {
    const localRecords = searchQuery.data?.tires?.records ?? [];
    const tireHubRecords = tireHubQuery.data?.tires ?? [];
    const tireConnectRecords = tireConnectQuery.data?.tires ?? [];
    return mergeAndDeduplicateResults(localRecords, tireHubRecords, tireConnectRecords, {
      tireConnectDetailsById: tireConnectDetailsQuery.data,
      tireConnectConnection: tireConnectConnectionQuery.data?.response,
    });
  }, [
    searchQuery.data?.tires?.records,
    tireConnectConnectionQuery.data?.response,
    tireConnectDetailsQuery.data,
    tireConnectQuery.data?.tires,
    tireHubQuery.data?.tires,
  ]);

  const availableSources = useMemo(() => {
    const sources = new Set<TireCatalogSource>();
    for (const record of normalizedRecords) {
      sources.add(record.source);
    }
    return enabledSources.filter((source) => sources.has(source));
  }, [enabledSources, normalizedRecords]);

  const mergedFilterOptions = useMemo(() => {
    const toStr = (v: unknown): string =>
      typeof v === "string" ? v : typeof v === "number" ? String(v) : (v as { name?: string })?.name ?? String(v);
    const addAll = (set: Set<string>, items: unknown[]) => {
      for (const item of items) {
        const s = toStr(item);
        if (s && s !== "[object Object]") set.add(s);
      }
    };

    const brands = new Set<string>();
    const seasons = new Set<string>();
    const speedRatings = new Set<string>();
    const loadIndexes = new Set<string>();

    addAll(brands, searchQuery.data?.filterOptions?.brands ?? searchQuery.data?.brands ?? []);
    addAll(seasons, searchQuery.data?.seasons ?? []);
    addAll(speedRatings, searchQuery.data?.filterOptions?.speedRatings ?? []);
    addAll(loadIndexes, searchQuery.data?.filterOptions?.loadIndexes ?? []);

    addAll(brands, tireHubQuery.data?.brands ?? []);
    addAll(seasons, tireHubQuery.data?.seasons ?? []);
    addAll(speedRatings, tireHubQuery.data?.speedRatings ?? []);
    addAll(loadIndexes, tireHubQuery.data?.loadIndexes ?? []);

    addAll(brands, tireConnectQuery.data?.brands ?? []);
    addAll(seasons, tireConnectQuery.data?.seasons ?? []);
    addAll(speedRatings, tireConnectQuery.data?.speedRatings ?? []);
    addAll(loadIndexes, tireConnectQuery.data?.loadIndexes ?? []);

    return {
      brands: Array.from(brands),
      seasons: Array.from(seasons),
      speedRatings: Array.from(speedRatings),
      loadIndexes: Array.from(loadIndexes),
    };
  }, [
    searchQuery.data?.brands,
    searchQuery.data?.filterOptions?.brands,
    searchQuery.data?.filterOptions?.loadIndexes,
    searchQuery.data?.filterOptions?.speedRatings,
    searchQuery.data?.seasons,
    tireConnectQuery.data?.brands,
    tireConnectQuery.data?.loadIndexes,
    tireConnectQuery.data?.seasons,
    tireConnectQuery.data?.speedRatings,
    tireHubQuery.data?.brands,
    tireHubQuery.data?.loadIndexes,
    tireHubQuery.data?.seasons,
    tireHubQuery.data?.speedRatings,
  ]);

  const sourceLoading = useMemo(
    () => ({
      local: searchQuery.isFetching,
      tireHub: tireHubQuery.isFetching,
      tireConnect: tireConnectQuery.isFetching,
    }),
    [searchQuery.isFetching, tireConnectQuery.isFetching, tireHubQuery.isFetching]
  );

  const isSearching = sourceLoading.local || sourceLoading.tireHub || sourceLoading.tireConnect;

  return {
    vehicleParams,
    sizeParams,
    searchParams,
    sizesQuery,
    searchQuery,
    tireHubQuery,
    tireConnectQuery,
    tireConnectConnectionQuery,
    tireConnectDetailsQuery,
    addOnServicesQuery,
    normalizedRecords,
    availableSources,
    mergedFilterOptions,
    sourceLoading,
    isSearching,
  };
}
