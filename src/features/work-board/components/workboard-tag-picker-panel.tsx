"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { normalizeWorkboardTag, TagScope } from "@/shared/lib/tag-domain";

import type { WorkboardEnhancedTag } from "../types";

import { WorkboardTagPickerRow } from "./workboard-tag-picker-row";

export const WORKBOARD_TAG_LIST_TAB = {
  RECENT: "recent",
  FAV: "fav",
  CUSTOM: "custom",
  SERVICE: "service",
} as const;

export type WorkboardTagListTab = (typeof WORKBOARD_TAG_LIST_TAB)[keyof typeof WORKBOARD_TAG_LIST_TAB];

interface WorkboardTagPickerPanelProps {
  tab: WorkboardTagListTab;
  onTabChange: (tab: WorkboardTagListTab) => void;
  onNewTag: () => void;
  onSelectTag: (tag: WorkboardEnhancedTag) => void;
  onToggleFavorite: (tag: WorkboardEnhancedTag) => void;
  onEditTag: (tag: WorkboardEnhancedTag) => void;
  selectedTagIds?: string[];
  isRowBusy?: boolean;
}

export function WorkboardTagPickerPanel({
  tab,
  onTabChange,
  onNewTag,
  onSelectTag,
  onToggleFavorite,
  onEditTag,
  selectedTagIds = [],
  isRowBusy = false,
}: WorkboardTagPickerPanelProps) {
  const t = useTranslations("workBoard");
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<string>("all");
  const debouncedSearch = useDebouncedValue(search.trim(), 320);

  const isSearchMode = debouncedSearch.length > 0;

  const listQuery = {
    data: [] as WorkboardEnhancedTag[],
    isLoading: false,
    isError: false,
  };

  const tabs: { id: WorkboardTagListTab; labelKey: string }[] = [
    { id: WORKBOARD_TAG_LIST_TAB.RECENT, labelKey: "tagTabRecent" },
    { id: WORKBOARD_TAG_LIST_TAB.FAV, labelKey: "tagTabFavourites" },
    { id: WORKBOARD_TAG_LIST_TAB.CUSTOM, labelKey: "tagTabCustom" },
    { id: WORKBOARD_TAG_LIST_TAB.SERVICE, labelKey: "tagTabServices" },
  ];

  const tags = listQuery.data ?? [];
  const selectedSet = useMemo(() => new Set(selectedTagIds), [selectedTagIds]);

  const availableScopes = useMemo(() => {
    const scopeSet = new Set(
      tags.map((tag) => normalizeWorkboardTag(tag).scope)
    );
    const filters = [{ id: "all", label: t("filterAll") }];
    if (scopeSet.has(TagScope.SERVICE)) {
      filters.push({ id: TagScope.SERVICE, label: t("tagTabServices") });
    }
    if (scopeSet.has(TagScope.WORK_ORDER)) {
      filters.push({ id: TagScope.WORK_ORDER, label: t("tagTabCustom") });
    }
    if (scopeSet.has(TagScope.CUSTOMER)) {
      filters.push({ id: TagScope.CUSTOMER, label: t("filterCustomerTags") });
    }
    if (scopeSet.has(TagScope.PRIORITY)) {
      filters.push({ id: TagScope.PRIORITY, label: t("filterPriorities") });
    }
    return filters;
  }, [tags, t]);

  useEffect(() => {
    if (availableScopes.some((scope) => scope.id === scopeFilter)) return;
    setScopeFilter("all");
  }, [availableScopes, scopeFilter]);

  const scopedTags = useMemo(() => {
    const next = tags.filter((tag) => {
      if (scopeFilter === "all") return true;
      return normalizeWorkboardTag(tag).scope === scopeFilter;
    });
    next.sort((left, right) => {
      const leftSelected = selectedSet.has(left._id);
      const rightSelected = selectedSet.has(right._id);
      if (leftSelected !== rightSelected) return leftSelected ? -1 : 1;

      const leftFavorite = left.isFavorite === true;
      const rightFavorite = right.isFavorite === true;
      if (leftFavorite !== rightFavorite) return leftFavorite ? -1 : 1;

      const leftRecent = left.lastUsedAt ? Date.parse(left.lastUsedAt) : 0;
      const rightRecent = right.lastUsedAt ? Date.parse(right.lastUsedAt) : 0;
      if (leftRecent !== rightRecent) return rightRecent - leftRecent;

      return left.name.localeCompare(right.name);
    });
    return next;
  }, [scopeFilter, selectedSet, tags]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-gray-200 bg-slate-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
          <Search className="h-3.5 w-3.5 shrink-0 text-gray-400" strokeWidth={1.5} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("tagSearchPlaceholder")}
            className="min-w-0 flex-1 bg-transparent text-xs text-gray-900 placeholder:text-gray-400 outline-none dark:text-gray-100 dark:placeholder:text-gray-500"
            aria-label={t("tagSearchLabel")}
          />
        </div>
        <button
          type="button"
          onClick={onNewTag}
          className="shrink-0 rounded-full border border-teal-600 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-300 dark:hover:bg-teal-950/40"
        >
          {t("tagNewTag")}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-gray-100 pb-2 dark:border-gray-800">
        {tabs.map(({ id, labelKey }) => {
          const active = !isSearchMode && tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-600"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {t(labelKey)}
            </button>
          );
        })}
      </div>

      {availableScopes.length > 1 ? (
        <div className="flex flex-wrap gap-1.5">
          {availableScopes.map((scope) => {
            const active = scope.id === scopeFilter;
            return (
              <button
                key={scope.id}
                type="button"
                onClick={() => setScopeFilter(scope.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-600"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {scope.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isSearchMode && (
          <p className="mb-2 text-xs font-semibold text-teal-800 dark:text-teal-200">{t("tagSearchResults")}</p>
        )}
        {listQuery.isLoading && (
          <p className="py-6 text-center text-xs text-gray-500 dark:text-gray-400">{t("tagListLoading")}</p>
        )}
        {listQuery.isError && (
          <p className="py-6 text-center text-xs text-red-600 dark:text-red-400">{t("tagListError")}</p>
        )}
        {!listQuery.isLoading && !listQuery.isError && scopedTags.length === 0 && (
          <p className="py-6 text-center text-xs text-gray-500 dark:text-gray-400">{t("tagListEmpty")}</p>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {scopedTags.map((row) => (
            <WorkboardTagPickerRow
              key={row._id}
              tag={row}
              onSelect={onSelectTag}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEditTag}
              isSelected={selectedSet.has(row._id)}
              isBusy={isRowBusy}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
