"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { CustomerVehicleDetail } from "../lib/mock-types";

import type {
  ConcernStagedCatalogItem,
  RepairOrderConcernDraft,
} from "../lib/repair-order-concern-draft";
import type { ServiceAddCatalogRow } from "../lib/service-add-line-types";

const MAX_RECENT_FOR_YOU = 12;

function normalizeDefaultQty(value: number | null | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  const nextValue = Math.round(value);
  return nextValue >= 1 ? nextValue : undefined;
}

interface UseRecentLineItemsArgs {
  concernDrafts: RepairOrderConcernDraft[];
  vehicle: CustomerVehicleDetail | null;
  advisorStorageKey: string | null;
}

interface UseRecentLineItemsResult {
  recentInRo: ServiceAddCatalogRow[];
  recentForYou: ServiceAddCatalogRow[];
  suggestedForVehicle: ServiceAddCatalogRow[];
  rememberPick: (row: ServiceAddCatalogRow) => void;
}

function uniqueById(rows: ServiceAddCatalogRow[]): ServiceAddCatalogRow[] {
  const seen = new Set<string>();
  const out: ServiceAddCatalogRow[] = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    out.push(row);
  }
  return out;
}

function getVehicleKeywords(vehicle: CustomerVehicleDetail | null): string[] {
  if (!vehicle) return [];

  const raw = [
    vehicle.make,
    vehicle.model,
    vehicle.year,
    vehicle.engine,
    vehicle.trim,
    vehicle.subModel,
  ]
    .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
    .flatMap((value) => value.toLowerCase().split(/\s+/))
    .map((value) => value.trim())
    .filter((value) => value.length >= 3);

  return Array.from(new Set(raw));
}

function toRecentRowFromDraft(row: ConcernStagedCatalogItem): ServiceAddCatalogRow | null {
  if (!row) return null;
  const isFeeRow = row.catalogKind === "other" && row.lineItemType === "hazmatFee";
  const isDiscountRow = row.catalogKind === "other" && row.lineItemType === "discount";
  if (row.catalogKind !== "part" && row.catalogKind !== "labor" && !isFeeRow && !isDiscountRow) {
    return null;
  }
  const catalogKind: ServiceAddCatalogRow["catalogKind"] = isFeeRow
    ? "fee"
    : isDiscountRow
      ? "discount"
      : row.catalogKind === "labor"
        ? "labor"
        : "part";
  const lineItemType: ServiceAddCatalogRow["lineItemType"] = isFeeRow
    ? "fee"
    : isDiscountRow
      ? "discount"
      : row.catalogKind === "labor"
        ? "labor"
        : "part";
  const sourceType = isFeeRow ? "hazmatFee" : isDiscountRow ? "discount" : row.catalogKind;
  const discountType = row.discountType === "value" ? "value" : row.discountType === "percentage" ? "percentage" : undefined;
  const discountValue =
    typeof row.discountValue === "number" && Number.isFinite(row.discountValue) ? row.discountValue : undefined;

  return {
    id: row.catalogId,
    catalogKind,
    lineItemType,
    title: row.title,
    titleFr: row.titleFr,
    code: row.code,
    brand: row.brand,
    categoryId: row.categoryId,
    cost: row.cost,
    onHandQty: row.onHandQty,
    defaultQty: catalogKind === "part" ? normalizeDefaultQty(row.quantity) : undefined,
    unitPrice: row.unitPrice ?? 0,
    isTaxable: row.isTaxable ?? (isDiscountRow ? false : true),
    discountType,
    discountValue,
    source: {
      _id: row.catalogId,
      title: row.title,
      titleFR: row.titleFr,
      type: sourceType,
      code: row.code,
      brand: row.brand,
      cost: row.cost,
      price: row.unitPrice,
      count: catalogKind === "part" ? normalizeDefaultQty(row.quantity) : undefined,
      isTaxable: row.isTaxable ?? (isDiscountRow ? false : true),
      category: row.categoryId ? { categoryId: row.categoryId } : undefined,
      discountType,
      discountValue,
    },
  };
}

export function useRecentLineItems({
  concernDrafts,
  vehicle,
  advisorStorageKey,
}: UseRecentLineItemsArgs): UseRecentLineItemsResult {
  const storageKey = advisorStorageKey
    ? `ro-service-add-recent:${advisorStorageKey}`
    : "ro-service-add-recent:default";

  const [recentForYou, setRecentForYou] = useState<ServiceAddCatalogRow[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      setRecentForYou([]);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as ServiceAddCatalogRow[];
      if (!Array.isArray(parsed)) {
        setRecentForYou([]);
        return;
      }
      const filtered = parsed.filter(
        (row) =>
          row.catalogKind === "part" ||
          row.catalogKind === "labor" ||
          row.catalogKind === "fee" ||
          row.catalogKind === "discount"
      );
      setRecentForYou(filtered);
    } catch {
      setRecentForYou([]);
    }
  }, [storageKey]);

  const rememberPick = useCallback(
    (row: ServiceAddCatalogRow) => {
      setRecentForYou((previous) => {
        const deduped = uniqueById([row, ...previous]).slice(0, MAX_RECENT_FOR_YOU);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, JSON.stringify(deduped));
        }
        return deduped;
      });
    },
    [storageKey]
  );

  const recentInRo = useMemo(() => {
    const stagedRows = concernDrafts.flatMap((draft) => draft.stagedCatalogItems ?? []);
    const mapped = stagedRows
      .map(toRecentRowFromDraft)
      .filter((row): row is ServiceAddCatalogRow => row != null)
      .reverse();
    return uniqueById(mapped).slice(0, 6);
  }, [concernDrafts]);

  const suggestedForVehicle = useMemo(() => {
    const pool = uniqueById([...recentForYou]);
    const keywords = getVehicleKeywords(vehicle);
    if (keywords.length === 0) {
      return pool.slice(0, 4);
    }

    const matched = pool.filter((row) => {
      const title = row.title.toLowerCase();
      return keywords.some((keyword) => title.includes(keyword));
    });

    if (matched.length > 0) {
      return matched.slice(0, 4);
    }

    return pool.slice(0, 4);
  }, [recentForYou, vehicle]);

  return {
    recentInRo,
    recentForYou: recentForYou.slice(0, 6),
    suggestedForVehicle,
    rememberPick,
  };
}
