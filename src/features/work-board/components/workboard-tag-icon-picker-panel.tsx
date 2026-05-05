"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import type { WorkboardEnhancedTag } from "../types";

import { WorkboardTagSvg } from "./workboard-tag-svg";

type IconCategory = "all" | "service" | "custom" | "other";

interface WorkboardTagIconPickerPanelProps {
  structureTags: WorkboardEnhancedTag[];
  onBack: () => void;
  onPick: (pick: { iconId: string; icon: string; iconName: string }) => void;
}

function tagCategoryBucket(tag: WorkboardEnhancedTag): IconCategory {
  const c = (tag.tagCategory ?? "").toLowerCase();
  if (c === "service") return "service";
  if (c === "custom") return "custom";
  return "other";
}

function mergeUniqueByIconId(lists: WorkboardEnhancedTag[][]): WorkboardEnhancedTag[] {
  const map = new Map<string, WorkboardEnhancedTag>();
  for (const list of lists) {
    for (const t of list) {
      if (t.iconId && t.icon) map.set(t.iconId, t);
    }
  }
  return [...map.values()];
}

export function WorkboardTagIconPickerPanel({
  structureTags,
  onBack,
  onPick,
}: WorkboardTagIconPickerPanelProps) {
  const t = useTranslations("workBoard");
  const [filter, setFilter] = useState<IconCategory>("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 280);

  const searchQuery = { data: [] as WorkboardEnhancedTag[], isLoading: false };
  const serviceQuery = { data: [] as WorkboardEnhancedTag[], isLoading: false };
  const customQuery = { data: [] as WorkboardEnhancedTag[], isLoading: false };

  const merged = useMemo(() => {
    if (debouncedSearch.length > 0) {
      return mergeUniqueByIconId([searchQuery.data ?? []]);
    }
    return mergeUniqueByIconId([
      structureTags,
      serviceQuery.data ?? [],
      customQuery.data ?? [],
    ]);
  }, [
    debouncedSearch.length,
    structureTags,
    searchQuery.data,
    serviceQuery.data,
    customQuery.data,
  ]);

  const filtered = useMemo(() => {
    if (filter === "all") return merged;
    return merged.filter((x) => tagCategoryBucket(x) === filter);
  }, [filter, merged]);

  const chips: { id: IconCategory; labelKey: string }[] = [
    { id: "all", labelKey: "tagIconFilterAll" },
    { id: "service", labelKey: "tagCategoryService" },
    { id: "custom", labelKey: "tagCategoryCustom" },
    { id: "other", labelKey: "tagIconFilterOther" },
  ];

  const loading =
    debouncedSearch.length > 0
      ? searchQuery.isLoading
      : serviceQuery.isLoading || customQuery.isLoading;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-start gap-2 border-b border-gray-100 bg-slate-50/80 p-3 dark:border-gray-800 dark:bg-gray-900/80">
        <button
          type="button"
          onClick={onBack}
          className="rounded p-1 text-gray-500 hover:bg-white dark:hover:bg-gray-800"
          aria-label={t("tagBack")}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("tagIconPickerTitle")}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t("tagIconPickerSubtitle")}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-slate-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
          <Search className="h-3.5 w-3.5 shrink-0 text-gray-400" strokeWidth={1.5} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("tagIconSearchPlaceholder")}
            className="min-w-0 flex-1 bg-transparent text-xs text-gray-900 outline-none dark:text-gray-100"
            aria-label={t("tagIconSearchLabel")}
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {chips.map((c) => {
            const active = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter(c.id)}
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  active
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                }`}
              >
                {t(c.labelKey)}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t("tagIconGridHeading")}
        </p>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {loading && (
            <p className="py-6 text-center text-xs text-gray-500 dark:text-gray-400">{t("tagListLoading")}</p>
          )}
          {!loading && filtered.length === 0 && (
            <p className="py-6 text-center text-xs text-gray-500 dark:text-gray-400">{t("tagIconEmpty")}</p>
          )}
          <div className="grid grid-cols-6 gap-1 sm:grid-cols-8">
            {filtered.map((tag) => (
              <button
                key={`${tag._id}-${tag.iconId}`}
                type="button"
                onClick={() =>
                  onPick({
                    iconId: tag.iconId,
                    icon: tag.icon,
                    iconName: tag.iconName ?? tag.name,
                  })
                }
                className="flex aspect-square items-center justify-center rounded-md bg-slate-100 p-1 transition-colors hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 [&_svg]:max-h-6 [&_svg]:max-w-6"
                aria-label={tag.name}
                title={tag.name}
              >
                <WorkboardTagSvg svgHtml={tag.icon} label={tag.name} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
