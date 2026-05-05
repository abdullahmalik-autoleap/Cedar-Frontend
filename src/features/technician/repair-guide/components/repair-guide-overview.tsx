"use client"; // Client: high-signal landing tab for repair guide flyout

import { useTranslations } from "next-intl";
import { BookOpen, ChevronRight } from "lucide-react";

import type { MotorContentListItemRaw } from "../lib/motor-types";

import type { RepairGuideTab } from "../types";
import { RepairGuideTab as TabValues } from "../types";

// ── Types ────────────────────────────────────────────

interface RepairGuideOverviewProps {
  vehicleLabel: string;
  serviceTitle?: string;
  isMotorConnected: boolean;
  /** When Motor is connected but the vehicle has no catalog/base id, lists cannot load. */
  hasMotorCatalogVehicleId: boolean;
  procedureTop: MotorContentListItemRaw[];
  wiringTop: MotorContentListItemRaw[];
  specTop: MotorContentListItemRaw[];
  bulletinTop: MotorContentListItemRaw[];
  onOpenTab: (tab: RepairGuideTab) => void;
  onSelectListItem: (tab: RepairGuideTab, item: MotorContentListItemRaw) => void;
}

// ── Component ────────────────────────────────────────

export function RepairGuideOverview({
  vehicleLabel,
  serviceTitle,
  isMotorConnected,
  hasMotorCatalogVehicleId,
  procedureTop,
  wiringTop,
  specTop,
  bulletinTop,
  onOpenTab,
  onSelectListItem,
}: RepairGuideOverviewProps) {
  const t = useTranslations("repairGuide");

  if (!isMotorConnected) {
    return (
      <div className="rounded-lg border border-amber-600 bg-amber-50 p-4 text-sm text-amber-700">
        {t("notConnected")}
      </div>
    );
  }

  if (!hasMotorCatalogVehicleId) {
    return (
      <div className="rounded-lg border border-amber-600 bg-amber-50 p-4 text-sm text-amber-700">
        {t("catalogIdMissing")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 overflow-y-auto pb-4">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {t("context")}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-900">{vehicleLabel}</p>
        {serviceTitle ? (
          <p className="mt-0.5 text-xs text-teal-700">{serviceTitle}</p>
        ) : null}
      </div>

      <OverviewSection
        title={t("sectionProcedures")}
        tab={TabValues.PROCEDURES}
        items={procedureTop}
        emphasizeItems
        onOpenTab={onOpenTab}
        onSelect={onSelectListItem}
      />
      <OverviewSection
        title={t("sectionWiring")}
        tab={TabValues.WIRING}
        items={wiringTop}
        onOpenTab={onOpenTab}
        onSelect={onSelectListItem}
      />
      <OverviewSection
        title={t("sectionSpecifications")}
        tab={TabValues.SPECIFICATIONS}
        items={specTop}
        onOpenTab={onOpenTab}
        onSelect={onSelectListItem}
      />
      <OverviewSection
        title={t("sectionBulletins")}
        tab={TabValues.BULLETINS}
        items={bulletinTop}
        onOpenTab={onOpenTab}
        onSelect={onSelectListItem}
      />

      <button
        type="button"
        onClick={() => onOpenTab(TabValues.ASK)}
        className="flex items-center justify-center gap-2 rounded-full border border-teal-700/30 bg-teal-50 py-3 text-sm font-medium text-teal-700"
      >
        <BookOpen className="h-4 w-4" />
        {t("openAsk")}
      </button>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────

interface OverviewSectionProps {
  title: string;
  tab: RepairGuideTab;
  items: MotorContentListItemRaw[];
  /** Slightly larger list type for procedure previews (main Procedures tab uses the same scale). */
  emphasizeItems?: boolean;
  onOpenTab: (tab: RepairGuideTab) => void;
  onSelect: (tab: RepairGuideTab, item: MotorContentListItemRaw) => void;
}

function OverviewSection({
  title,
  tab,
  items,
  emphasizeItems = false,
  onOpenTab,
  onSelect,
}: OverviewSectionProps) {
  const t = useTranslations("repairGuide");
  const top = items.slice(0, 3);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => onOpenTab(tab)}
          className="flex items-center gap-0.5 text-xs font-medium text-teal-700"
        >
          {t("seeAll")}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {top.length === 0 ? (
        <p className="text-xs text-slate-400">{t("noneYet")}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {top.map((item) => (
            <li key={item.applicationId}>
              <button
                type="button"
                onClick={() => onSelect(tab, item)}
                className={`w-full rounded border border-slate-100 bg-white px-3 py-2 text-left transition-colors hover:border-teal-700/30 hover:bg-teal-50 ${
                  emphasizeItems ? "text-sm font-medium leading-snug" : "text-xs"
                } text-slate-900`}
              >
                {item.displayName}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
