"use client"; // Client: Motor repair guide flyout with lists + detail viewer

import { useCallback, useId, useMemo, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { EntityManagementFlyout } from "@/shared/components/layout/entity-management-flyout";

import type { MotorContentListItemRaw } from "../lib/motor-types";

import { resolveMotorGuideFilters } from "../lib/motor-default-services";
import {
  groupMotorProceduresByCategory,
  mergeMotorListItems,
  pickPrimaryLink,
  rankByServiceTitle,
} from "../lib/repair-guide-transformers";
import { useRepairGuideTab } from "../hooks/use-repair-guide-tab";
import type { RepairGuideOpenContext, RepairGuideTab } from "../types";
import { RepairGuideTab as TabValues } from "../types";

import { RepairGuideAssistant } from "./repair-guide-assistant";
import { RepairGuideDocumentViewer, type RepairGuideViewerMode } from "./repair-guide-document-viewer";
import {
  CollapsibleCategorySection,
  RepairGuideListLoadMore,
  RepairGuideListRowLabels,
} from "./repair-guide-list-panels";
import { RepairGuideOverview } from "./repair-guide-overview";
import { RepairGuideSpecificationsTab } from "./repair-guide-specifications-tab";

// ── Types ────────────────────────────────────────────

interface RepairGuideFlyoutProps {
  context: RepairGuideOpenContext;
  initialTab: RepairGuideTab;
  onClose: () => void;
}

// ── Component ────────────────────────────────────────

export function RepairGuideFlyout({
  context,
  initialTab,
  onClose,
}: RepairGuideFlyoutProps) {
  const t = useTranslations("repairGuide");

  const { tab, setTab } = useRepairGuideTab(context.shopVehicleId, initialTab);
  const [searchInput, setSearchInput] = useState(context.serviceTitle ?? "");
  const [viewerMode, setViewerMode] = useState<RepairGuideViewerMode | null>(null);
  const [grounding, setGrounding] = useState<
    Array<{
      kind: "procedure" | "wiring" | "bulletin" | "spec";
      title: string;
      text: string;
    }>
  >([]);

  const catalogMotorVehicleId = context.motorCatalogVehicleId ?? "";
  const serviceTitle = context.serviceTitle ?? "";

  const effectiveGuideFilters = context.motorGuideFilters;
  const filtersKey = context.motorGuideFilters
    ? `${context.motorGuideFilters.EN}|${context.motorGuideFilters.CO}|${context.motorGuideFilters.SM}|${context.motorGuideFilters.GroupID ?? ""}`
    : "none";

  const listQuery = useMemo(
    () => ({
      motorVehicleId: catalogMotorVehicleId,
      EN: effectiveGuideFilters?.EN ?? "",
      CO: effectiveGuideFilters?.CO ?? "",
      SM: effectiveGuideFilters?.SM ?? "",
      GroupID: effectiveGuideFilters?.GroupID ?? "",
      searchTerm: searchInput,
      page: 1,
    }),
    [catalogMotorVehicleId, effectiveGuideFilters, searchInput]
  );

  const specItems: MotorContentListItemRaw[] = [];
  const procItems: MotorContentListItemRaw[] = [];
  const wireItems: MotorContentListItemRaw[] = [];
  const bullItems: MotorContentListItemRaw[] = [];

  const rankedProc = useMemo(
    () => rankByServiceTitle(procItems, serviceTitle),
    [procItems, serviceTitle]
  );
  const rankedWire = useMemo(
    () => rankByServiceTitle(wireItems, serviceTitle),
    [wireItems, serviceTitle]
  );
  const rankedSpec = useMemo(
    () => rankByServiceTitle(specItems, serviceTitle),
    [specItems, serviceTitle]
  );
  const rankedBull = useMemo(
    () => rankByServiceTitle(bullItems, serviceTitle),
    [bullItems, serviceTitle]
  );

  const procedureSections = useMemo(
    () => groupMotorProceduresByCategory(procItems),
    [procItems]
  );
  const procedureSectionHeadingPrefix = useId();

  const pushGrounding = useCallback(
    (row: { kind: "procedure" | "wiring" | "bulletin" | "spec"; title: string; text: string }) => {
      setGrounding((prev) => {
        const next = [...prev.filter((p) => p.title !== row.title || p.kind !== row.kind), row];
        return next.slice(-8);
      });
    },
    []
  );

  const handleSelectItem = useCallback(
    (_which: RepairGuideTab, _item: MotorContentListItemRaw) => {
      // No-op: API calls removed
    },
    []
  );

  const listLoading = false;
  const listError = false;
  const detailBusy = false;
  const detailFailed = false;

  const tabs: { id: RepairGuideTab; label: string }[] = [
    { id: TabValues.OVERVIEW, label: t("tabOverview") },
    { id: TabValues.PROCEDURES, label: t("tabProcedures") },
    { id: TabValues.WIRING, label: t("tabWiring") },
    { id: TabValues.SPECIFICATIONS, label: t("tabSpecifications") },
    { id: TabValues.BULLETINS, label: t("tabBulletins") },
    { id: TabValues.ASK, label: t("tabAsk") },
  ];

  const listForTab = useCallback(
    (which: RepairGuideTab): MotorContentListItemRaw[] => {
      switch (which) {
        case TabValues.PROCEDURES:
          return rankedProc;
        case TabValues.WIRING:
          return rankedWire;
        case TabValues.SPECIFICATIONS:
          return rankedSpec;
        case TabValues.BULLETINS:
          return rankedBull;
        default:
          return [];
      }
    },
    [rankedBull, rankedProc, rankedSpec, rankedWire]
  );

  return (
    <EntityManagementFlyout
      open
      onClose={onClose}
      titleId="repair-guide-title"
      title={<span id="repair-guide-title">{t("title")}</span>}
      description={
        <span>
          {context.vehicleDisplayName}
          {context.serviceTitle ? ` · ${context.serviceTitle}` : ""}
        </span>
      }
      headerActions={
        <button
          type="button"
          onClick={onClose}
          className="rounded p-2 text-slate-700 hover:bg-slate-50"
          aria-label={t("closeAria")}
        >
          <X className="h-5 w-5" />
        </button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          role="tablist"
          aria-label={t("tabsAria")}
          className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 px-4 py-2"
        >
          {tabs.map(({ id, label }) => {
            const selected = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? "bg-teal-700 text-white"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col p-4">
          {tab === TabValues.OVERVIEW ? (
            <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
              <div className="min-h-0 flex-1 overflow-y-auto lg:max-w-[min(100%,420px)]">
                <RepairGuideOverview
                  vehicleLabel={context.vehicleDisplayName}
                  serviceTitle={context.serviceTitle}
                  isMotorConnected={context.isMotorConnected}
                  hasMotorCatalogVehicleId={catalogMotorVehicleId.length > 0}
                  procedureTop={rankedProc}
                  wiringTop={rankedWire}
                  specTop={rankedSpec}
                  bulletinTop={rankedBull}
                  onOpenTab={setTab}
                  onSelectListItem={handleSelectItem}
                />
              </div>
              <div className="flex min-h-[280px] min-w-0 flex-1 flex-col">
                <RepairGuideDocumentViewer mode={viewerMode} />
              </div>
            </div>
          ) : tab === TabValues.ASK ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <RepairGuideAssistant
                context={context}
                grounding={grounding}
                searchQuery={searchInput}
              />
            </div>
          ) : tab === TabValues.SPECIFICATIONS ? (
            <RepairGuideSpecificationsTab
              shopVehicleId={context.shopVehicleId}
              items={rankedSpec}
              listQuery={listQuery}
              filtersKey={filtersKey}
              scope={undefined}
              companyId={null}
              shopId={null}
              searchInput={searchInput}
              onSearchInputChange={setSearchInput}
              isListLoading={false}
              isListError={false}
              onGroundingItem={pushGrounding}
            />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
              <div className="flex min-h-0 w-full flex-col border-b border-slate-100 pb-3 md:w-[40%] md:border-b-0 md:border-r md:pb-0 md:pr-3">
                <label className="mb-2 block text-xs font-medium text-slate-700">
                  {t("searchLabel")}
                  <input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-sm"
                    type="search"
                  />
                </label>
                {listLoading ? (
                  <p className="text-xs text-slate-700">{t("loading")}</p>
                ) : listError ? (
                  <p className="text-xs text-red-700">{t("listError")}</p>
                ) : tab === TabValues.PROCEDURES ? (
                  <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
                    <p className="mb-2 text-[11px] text-slate-400">
                      {t("procedureCount", { count: procItems.length })}
                    </p>
                    {procedureSections.map((section) => (
                      <CollapsibleCategorySection
                        key={section.categoryKey}
                        section={section}
                        headingPrefix={procedureSectionHeadingPrefix}
                        uncategorizedLabel={t("procedureCategoryOther")}
                        onSelectItem={(item) => handleSelectItem(tab, item)}
                        detailBusy={detailBusy}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
                      {listForTab(tab).map((item) => (
                        <li key={item.applicationId}>
                          <button
                            type="button"
                            onClick={() => handleSelectItem(tab, item)}
                            disabled={detailBusy}
                            className="w-full rounded border border-transparent px-2 py-2 text-left hover:border-teal-700/30 hover:bg-teal-50 disabled:opacity-50"
                          >
                            <RepairGuideListRowLabels item={item} dense />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {detailFailed ? (
                  <p className="mt-2 text-xs text-red-700">{t("detailError")}</p>
                ) : null}
              </div>
              <div className="flex min-h-[280px] min-w-0 flex-1 flex-col">
                <RepairGuideDocumentViewer mode={viewerMode} />
              </div>
            </div>
          )}
        </div>
      </div>
    </EntityManagementFlyout>
  );
}
