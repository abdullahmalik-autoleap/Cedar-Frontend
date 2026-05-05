"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { ConcernLinkedItemsChipRow, type LinkedItemMeta } from "@/features/concerns/components/concern-linked-items-chip-row";
import { chipRefForLinkedItem } from "@/features/concerns/lib/concern-linked-items-utils";
import type { ConcernLinkedItem } from "@/features/concerns/types";
import type { ConcernLinkedItemType } from "@/shared/lib/concern-linked-item-types";

// ── Types ────────────────────────────────────────────
type PickerTab =
  | "services"
  | "parts"
  | "labor"
  | "partLookups"
  | "discounts"
  | "tires"
  | "bundles"
  | "other";

interface ConcernLinkedItemsPickerProps {
  companyId: string | null;
  shopId: string | null;
  /** When editing an existing concern, pass its ID so pre-existing chips resolve their titles. */
  concernId?: string | null;
  value: ConcernLinkedItem[];
  onChange: (items: ConcernLinkedItem[]) => void;
  disabled?: boolean;
}

// ── Mock query shape ─────────────────────────────────
interface MockCatalogRecord {
  _id: string;
  title?: string;
  code?: string;
}

const EMPTY_RECORDS: { records: MockCatalogRecord[] } = { records: [] };
const MOCK_QUERY = { data: EMPTY_RECORDS, isLoading: false, isError: false };

// ── Helpers ──────────────────────────────────────────
function sortLinkedItems(items: ConcernLinkedItem[]): ConcernLinkedItem[] {
  return [...items]
    .sort((a, b) => a.position - b.position)
    .map((row, index) => ({ ...row, position: index }));
}

function isSelected(value: ConcernLinkedItem[], itemType: ConcernLinkedItemType, itemId: string): boolean {
  return value.some((row) => row.itemType === itemType && row.itemId === itemId);
}

// ── Component ────────────────────────────────────────
export const ConcernLinkedItemsPicker = ({
  companyId: _companyId,
  shopId: _shopId,
  concernId: _concernId,
  value,
  onChange,
  disabled = false,
}: ConcernLinkedItemsPickerProps) => {
  const t = useTranslations("catalog");
  const [activeTab, setActiveTab] = useState<PickerTab>("services");
  const [search, setSearch] = useState("");
  const [metaByRef, setMetaByRef] = useState<Map<string, LinkedItemMeta>>(() => new Map());

  useEffect(() => {
    setSearch("");
  }, [activeTab]);

  const sortedValue = useMemo(() => sortLinkedItems(value), [value]);

  function toggleItem(
    itemType: ConcernLinkedItemType,
    itemId: string,
    meta: LinkedItemMeta,
    checked: boolean,
  ) {
    const ref = `${itemType}:${itemId}`;
    if (checked) {
      if (isSelected(value, itemType, itemId)) return;
      const next = sortLinkedItems([
        ...value,
        { itemType, itemId, position: value.length },
      ]);
      onChange(next);
      setMetaByRef((prev) => new Map(prev).set(ref, meta));
      return;
    }
    const filtered = value.filter((row) => !(row.itemType === itemType && row.itemId === itemId));
    onChange(sortLinkedItems(filtered));
  }

  const servicesQuery = MOCK_QUERY;
  const partsQuery = MOCK_QUERY;
  const laborQuery = MOCK_QUERY;
  const tiresQuery = MOCK_QUERY;
  const discountsQuery = MOCK_QUERY;
  const bundlesQuery = MOCK_QUERY;
  const feesQuery = MOCK_QUERY;
  const tireStorageQuery = MOCK_QUERY;
  const partLookupsQuery = { data: [] as Array<{ partTerminologyId: number; name: string }>, isLoading: false, isError: false };

  const tabs: { id: PickerTab; label: string }[] = [
    { id: "services", label: t("concernsLinkedTabServices") },
    { id: "parts", label: t("concernsLinkedTabParts") },
    { id: "labor", label: t("concernsLinkedTabLabor") },
    { id: "partLookups", label: t("concernsLinkedTabPartLookups") },
    { id: "discounts", label: t("concernsLinkedTabDiscounts") },
    { id: "tires", label: t("concernsLinkedTabTires") },
    { id: "bundles", label: t("concernsLinkedTabBundles") },
    { id: "other", label: t("concernsLinkedTabOther") },
  ];

  const listClassName =
    "max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-900";

  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {t("concernsLinkedCatalogItemsLabel")}
        </label>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t("concernsLinkedCatalogItemsHint")}</p>
      </div>

      <ConcernLinkedItemsChipRow
        items={sortedValue}
        metaByRef={metaByRef}
        removeAriaLabel={t("concernsLinkedRemoveChipAria")}
        onReorder={(next) => onChange(sortLinkedItems(next))}
        onRemove={(item) => {
          toggleItem(item.itemType, item.itemId, { title: "" }, false);
        }}
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            disabled={disabled}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "border border-teal-700 bg-teal-50 text-teal-800 dark:border-teal-600/40 dark:bg-[rgba(14,113,105,0.12)] dark:text-teal-400"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-navy-600 dark:bg-navy-800 dark:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <input
        value={search}
        disabled={disabled}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t("concernsLinkedSearchPlaceholder")}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-70 dark:border-navy-600 dark:bg-navy-500 dark:text-slate-100"
      />

      {activeTab === "services" ? (
        <div className={listClassName}>
          {servicesQuery.isLoading ? (
            <p className="px-3 py-2 text-sm text-slate-500">{t("concernsLoadingServices")}</p>
          ) : null}
          {servicesQuery.isError ? (
            <p className="px-3 py-2 text-sm text-red-700 dark:text-red-400">{t("concernsLoadingServicesError")}</p>
          ) : null}
          {!servicesQuery.isLoading &&
          !servicesQuery.isError &&
          (servicesQuery.data?.records?.length ?? 0) === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-500">{t("noResults")}</p>
          ) : null}
          {(servicesQuery.data?.records ?? []).map((service) => (
            <label
              key={service._id}
              className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-2 text-sm text-slate-800 last:border-b-0 dark:border-navy-700 dark:text-slate-200"
            >
              <input
                type="checkbox"
                disabled={disabled}
                checked={isSelected(value, "service", service._id)}
                onChange={(e) =>
                  toggleItem(
                    "service",
                    service._id,
                    { title: service.title ?? service._id },
                    e.target.checked,
                  )
                }
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-navy-600"
              />
              <span>{service.title ?? service._id}</span>
            </label>
          ))}
        </div>
      ) : null}

      {activeTab === "partLookups" ? (
        <div className={listClassName}>
          {partLookupsQuery.isLoading ? (
            <p className="px-3 py-2 text-sm text-slate-500">{t("concernsLinkedLoadingLookups")}</p>
          ) : null}
          {partLookupsQuery.isError ? (
            <p className="px-3 py-2 text-sm text-red-700 dark:text-red-400">{t("concernsLinkedLookupsError")}</p>
          ) : null}
          {!partLookupsQuery.isLoading && !partLookupsQuery.isError && (partLookupsQuery.data?.length ?? 0) === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-500">{t("noResults")}</p>
          ) : null}
          {(partLookupsQuery.data ?? []).map((row) => {
            const terminologyId = String(row.partTerminologyId);
            return (
              <label
                key={terminologyId}
                className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-2 text-sm text-slate-800 last:border-b-0 dark:border-navy-700 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={isSelected(value, "partLookup", terminologyId)}
                  onChange={(e) =>
                    toggleItem("partLookup", terminologyId, { title: row.name }, e.target.checked)
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-navy-600"
                />
                <span>{row.name}</span>
              </label>
            );
          })}
        </div>
      ) : null}

      {(
        [
          { tab: "parts" as const, query: partsQuery, itemType: "part" as const },
          { tab: "labor" as const, query: laborQuery, itemType: "labor" as const },
          { tab: "tires" as const, query: tiresQuery, itemType: "tire" as const },
          { tab: "discounts" as const, query: discountsQuery, itemType: "discount" as const },
          { tab: "bundles" as const, query: bundlesQuery, itemType: "bundle" as const },
        ] as const
      ).map(({ tab, query, itemType }) =>
        activeTab === tab ? (
          <div key={tab} className={listClassName}>
            {query.isLoading ? (
              <p className="px-3 py-2 text-sm text-slate-500">{t("concernsLinkedLoadingItems")}</p>
            ) : null}
            {query.isError ? (
              <p className="px-3 py-2 text-sm text-red-700 dark:text-red-400">{t("concernsLinkedItemsError")}</p>
            ) : null}
            {!query.isLoading && !query.isError && (query.data?.records?.length ?? 0) === 0 ? (
              <p className="px-3 py-2 text-sm text-slate-500">{t("noResults")}</p>
            ) : null}
            {(query.data?.records ?? []).map((row) => {
              const id = row._id?.trim() ?? "";
              if (!id) return null;
              const title = (row.title ?? row.code ?? id).trim() || id;
              return (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-2 text-sm text-slate-800 last:border-b-0 dark:border-navy-700 dark:text-slate-200"
                >
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={isSelected(value, itemType, id)}
                    onChange={(e) => toggleItem(itemType, id, { title }, e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-navy-600"
                  />
                  <span>{title}</span>
                </label>
              );
            })}
          </div>
        ) : null,
      )}

      {/* ── Other tab: fees + tire storage ───────────────── */}
      {activeTab === "other" ? (
        <div className={listClassName}>
          {feesQuery.isLoading || tireStorageQuery.isLoading ? (
            <p className="px-3 py-2 text-sm text-slate-500">{t("concernsLinkedLoadingItems")}</p>
          ) : null}
          {feesQuery.isError || tireStorageQuery.isError ? (
            <p className="px-3 py-2 text-sm text-red-700 dark:text-red-400">{t("concernsLinkedItemsError")}</p>
          ) : null}
          {!feesQuery.isLoading && !tireStorageQuery.isLoading &&
          !feesQuery.isError && !tireStorageQuery.isError &&
          (feesQuery.data?.records?.length ?? 0) === 0 &&
          (tireStorageQuery.data?.records?.length ?? 0) === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-500">{t("noResults")}</p>
          ) : null}
          {/* Fees (hazmatFee) */}
          {(feesQuery.data?.records ?? []).map((row) => {
            const id = row._id?.trim() ?? "";
            if (!id) return null;
            const title = (row.title ?? id).trim() || id;
            return (
              <label
                key={`fee:${id}`}
                className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-2 text-sm text-slate-800 last:border-b-0 dark:border-navy-700 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={isSelected(value, "hazmatFee", id)}
                  onChange={(e) => toggleItem("hazmatFee", id, { title, subtitle: t("concernsOtherSubtypeFee") }, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-navy-600"
                />
                <div className="min-w-0 flex-1">
                  <span className="block">{title}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">{t("concernsOtherSubtypeFee")}</span>
                </div>
              </label>
            );
          })}
          {/* Tire storage templates */}
          {(tireStorageQuery.data?.records ?? []).map((row) => {
            const id = row._id?.trim() ?? "";
            if (!id) return null;
            const title = (row.title ?? id).trim() || id;
            return (
              <label
                key={`tireStorage:${id}`}
                className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-2 text-sm text-slate-800 last:border-b-0 dark:border-navy-700 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={isSelected(value, "tireStorageTemplate", id)}
                  onChange={(e) => toggleItem("tireStorageTemplate", id, { title, subtitle: t("concernsOtherSubtypeTireStorage") }, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-navy-600"
                />
                <div className="min-w-0 flex-1">
                  <span className="block">{title}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">{t("concernsOtherSubtypeTireStorage")}</span>
                </div>
              </label>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
