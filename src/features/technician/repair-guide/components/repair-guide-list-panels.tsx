"use client";

import { useState } from "react";
import {
  type InfiniteData,
  type UseInfiniteQueryResult,
} from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import type { MotorContentListItemRaw } from "../lib/motor-types";

import {
  MOTOR_PROCEDURE_CATEGORY_UNCATEGORIZED,
  type MotorProcedureCategorySection,
} from "../lib/repair-guide-transformers";
import type { RepairGuideTab } from "../types";

type MotorListInfiniteResult = UseInfiniteQueryResult<
  InfiniteData<MotorContentListItemRaw[], number>,
  Error
>;

export function RepairGuideListRowLabels({
  item,
  dense = false,
}: {
  item: MotorContentListItemRaw;
  dense?: boolean;
}) {
  const t = useTranslations("repairGuide");
  const titleCls = dense
    ? "text-xs font-medium text-slate-900"
    : "text-sm font-medium leading-snug text-slate-900";
  const qualifier =
    typeof item.qualifier === "string" && item.qualifier.trim().length > 0
      ? item.qualifier.trim()
      : "";
  const desc = typeof item.description === "string" ? item.description.trim() : "";
  const count =
    typeof item.documentCount === "number" && item.documentCount > 0
      ? item.documentCount
      : null;
  return (
    <>
      <span className={`block ${titleCls}`}>{item.displayName}</span>
      {qualifier.length > 0 ? (
        <span className="mt-0.5 block line-clamp-2 text-[11px] italic leading-snug text-slate-500">
          {qualifier}
        </span>
      ) : null}
      {desc.length > 0 ? (
        <span className="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-slate-500">
          {desc}
        </span>
      ) : null}
      {count != null ? (
        <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">
          {t("documentCountBadge", { count })}
        </span>
      ) : null}
    </>
  );
}

export function RepairGuideListLoadMore({
  tab,
  wiringTabId,
  bulletinsTabId,
  wireQ,
  bullQ,
}: {
  tab: RepairGuideTab;
  wiringTabId: RepairGuideTab;
  bulletinsTabId: RepairGuideTab;
  wireQ: MotorListInfiniteResult;
  bullQ: MotorListInfiniteResult;
}) {
  const t = useTranslations("repairGuide");
  const q: MotorListInfiniteResult | null =
    tab === wiringTabId ? wireQ : tab === bulletinsTabId ? bullQ : null;
  if (q == null) return null;
  const loaded = q.data?.pages.flatMap((p) => p).length ?? 0;
  return (
    <div className="mt-2 shrink-0 border-t border-slate-100 pt-2">
      {q.hasNextPage ? (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => void q.fetchNextPage()}
          disabled={q.isFetchingNextPage}
          className="text-xs font-medium text-teal-700 disabled:opacity-50"
        >
          {q.isFetchingNextPage ? t("loading") : t("loadMore")}
        </button>
      ) : loaded > 0 ? (
        <p className="text-[11px] text-slate-400">
          {t("listEndHint")}
        </p>
      ) : null}
    </div>
  );
}

export function CollapsibleCategorySection({
  section,
  headingPrefix,
  uncategorizedLabel,
  onSelectItem,
  detailBusy,
}: {
  section: MotorProcedureCategorySection;
  headingPrefix: string;
  uncategorizedLabel: string;
  onSelectItem: (item: MotorContentListItemRaw) => void;
  detailBusy: boolean;
}) {
  const [open, setOpen] = useState(true);
  const headingId = `${headingPrefix}-${encodeURIComponent(section.categoryKey)}`;
  const sectionTitle =
    section.categoryKey === MOTOR_PROCEDURE_CATEGORY_UNCATEGORIZED
      ? uncategorizedLabel
      : section.categoryKey;
  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <button
        type="button"
        id={headingId}
        onClick={() => setOpen((v) => !v)}
        onMouseDown={(e) => e.preventDefault()}
        className="flex w-full items-center gap-1 rounded px-1 py-1.5 text-left hover:bg-slate-100"
      >
        <ChevronRight
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-90" : ""
          }`}
        />
        <span className="flex-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
          {sectionTitle}
        </span>
        <span className="shrink-0 text-[10px] tabular-nums text-slate-400">
          {section.items.length}
        </span>
      </button>
      {open ? (
        <ul className="mt-0.5 space-y-0.5 pl-3">
          {section.items.map((item) => (
            <li key={item.applicationId}>
              <button
                type="button"
                onClick={() => onSelectItem(item)}
                disabled={detailBusy}
                className="w-full rounded border border-transparent px-2 py-1.5 text-left hover:border-teal-700/30 hover:bg-teal-50 disabled:opacity-50"
              >
                <RepairGuideListRowLabels item={item} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
