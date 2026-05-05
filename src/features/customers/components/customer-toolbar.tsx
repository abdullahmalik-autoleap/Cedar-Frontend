"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Car, ChevronDown, Filter, Plus, Search, Tag, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

import type { CustomerTagApi } from "../types";

import type { CustomerStatusScope } from "@/features/customers/hooks/use-customers";

type MenuId = "tags" | "status" | "fleet" | "dates" | null;

interface CustomerToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusScope: CustomerStatusScope;
  onStatusScopeChange: (value: CustomerStatusScope) => void;
  fleetOnly: boolean;
  onFleetOnlyChange: (value: boolean) => void;
  disabled?: boolean;
  availableTags: CustomerTagApi[];
  tagsLoading?: boolean;
  selectedTagIds: string[];
  onSelectedTagIdsChange: (ids: string[]) => void;
  lastInvoiceStart: string;
  lastInvoiceEnd: string;
  onLastInvoiceStartChange: (value: string) => void;
  onLastInvoiceEndChange: (value: string) => void;
  onAddCustomer: () => void;
}

function useCloseOnEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);
}

function FilterChip({
  label,
  onRemove,
  removeAria,
}: {
  label: string;
  onRemove: () => void;
  removeAria: string;
}) {
  return (
    <span className="brand-neutral inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-teal-100 px-3 text-sm font-medium text-teal-900 dark:bg-teal-900/40 dark:text-teal-100">
      <Filter className="h-3.5 w-3.5 opacity-70" strokeWidth={1.5} aria-hidden />
      {label}
      <button
        type="button"
        className="rounded-full p-0.5 hover:bg-teal-200/80 dark:hover:bg-teal-800/60"
        aria-label={removeAria}
        onClick={onRemove}
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </span>
  );
}

export function CustomerToolbar({
  search,
  onSearchChange,
  statusScope,
  onStatusScopeChange,
  fleetOnly,
  onFleetOnlyChange,
  disabled,
  availableTags,
  tagsLoading,
  selectedTagIds,
  onSelectedTagIdsChange,
  lastInvoiceStart,
  lastInvoiceEnd,
  onLastInvoiceStartChange,
  onLastInvoiceEndChange,
  onAddCustomer,
}: CustomerToolbarProps) {
  const t = useTranslations("customers");
  const [openMenu, setOpenMenu] = useState<MenuId>(null);

  const closeMenus = useCallback(() => setOpenMenu(null), []);
  useCloseOnEscape(openMenu != null, closeMenus);

  const sortedTags = useMemo(
    () =>
      [...availableTags].sort((a, b) =>
        (a.nameSort ?? a.name).localeCompare(b.nameSort ?? b.name, undefined, {
          sensitivity: "base",
        })
      ),
    [availableTags]
  );

  const menuBtn =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-teal-950 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-100 dark:hover:bg-[#1A2234]";
  const menuBtnActive = "bg-slate-100 dark:bg-slate-800/80";

  const statusButtonLabel =
    statusScope === "all"
      ? t("toolbarStatusAll")
      : statusScope === "active"
        ? t("toolbarStatusActive")
        : t("toolbarStatusInactive");
  const fleetButtonLabel = fleetOnly ? t("toolbarFleetOnly") : t("toolbarFleetAll");

  const hasChips =
    statusScope !== "all" ||
    fleetOnly ||
    selectedTagIds.length > 0 ||
    lastInvoiceStart.length > 0 ||
    lastInvoiceEnd.length > 0;

  return (
    <div
      className={cn(
        "relative border-b border-slate-100 px-4 py-4 dark:border-[#243044]",
        openMenu != null && "z-20"
      )}
    >
      {openMenu ? (
        <button
          type="button"
          className="fixed inset-0 z-30 cursor-default bg-black/10 dark:bg-black/30"
          aria-hidden
          onClick={closeMenus}
        />
      ) : null}

      <div className="relative z-50">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              strokeWidth={1.5}
              aria-hidden
            />
            <label htmlFor="customer-toolbar-search" className="sr-only">
              {t("searchPlaceholder")}
            </label>
            <input
              id="customer-toolbar-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              disabled={disabled}
              placeholder={t("searchPlaceholder")}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500"
              autoComplete="off"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <div className="relative z-50">
              <button
                type="button"
                className={cn(menuBtn, (openMenu === "tags" || selectedTagIds.length > 0) && menuBtnActive)}
                disabled={disabled}
                aria-expanded={openMenu === "tags"}
                aria-haspopup="listbox"
                onClick={() => setOpenMenu((menu) => (menu === "tags" ? null : "tags"))}
              >
                <Tag className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                {t("toolbarTags")}
                {selectedTagIds.length > 0 ? (
                  <span className="rounded-full bg-teal-100 px-1.5 text-xs font-semibold text-teal-900 dark:bg-teal-900/50 dark:text-teal-200">
                    {selectedTagIds.length}
                  </span>
                ) : null}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
              </button>
              {openMenu === "tags" ? (
                <div
                  className="absolute right-0 top-full z-50 mt-1 max-h-64 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white py-2 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
                  role="listbox"
                >
                  {tagsLoading ? (
                    <p className="px-3 py-2 text-xs text-slate-500">{t("tagsLoading")}</p>
                  ) : sortedTags.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-slate-500">{t("toolbarNoTags")}</p>
                  ) : (
                    sortedTags.map((tag) => {
                      const checked = selectedTagIds.includes(tag._id);
                      return (
                        <label
                          key={tag._id}
                          className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]"
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                            checked={checked}
                            disabled={disabled}
                            onChange={(event) => {
                              if (event.target.checked) {
                                onSelectedTagIdsChange([...selectedTagIds, tag._id]);
                                return;
                              }
                              onSelectedTagIdsChange(selectedTagIds.filter((id) => id !== tag._id));
                            }}
                          />
                          {tag.name}
                        </label>
                      );
                    })
                  )}
                </div>
              ) : null}
            </div>

            <div className="relative z-50">
              <button
                type="button"
                className={cn(menuBtn, (openMenu === "status" || statusScope !== "all") && menuBtnActive)}
                disabled={disabled}
                aria-expanded={openMenu === "status"}
                onClick={() => setOpenMenu((menu) => (menu === "status" ? null : "status"))}
              >
                <Filter className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                {statusButtonLabel}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
              </button>
              {openMenu === "status" ? (
                <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      statusScope === "all" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onStatusScopeChange("all");
                      closeMenus();
                    }}
                  >
                    {t("toolbarStatusAll")}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      statusScope === "active" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onStatusScopeChange("active");
                      closeMenus();
                    }}
                  >
                    {t("toolbarStatusActive")}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      statusScope === "inactive" && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onStatusScopeChange("inactive");
                      closeMenus();
                    }}
                  >
                    {t("toolbarStatusInactive")}
                  </button>
                </div>
              ) : null}
            </div>

            <div className="relative z-50">
              <button
                type="button"
                className={cn(menuBtn, (openMenu === "fleet" || fleetOnly) && menuBtnActive)}
                disabled={disabled}
                aria-expanded={openMenu === "fleet"}
                onClick={() => setOpenMenu((menu) => (menu === "fleet" ? null : "fleet"))}
              >
                <Car className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                {fleetButtonLabel}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
              </button>
              {openMenu === "fleet" ? (
                <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-[#243044] dark:bg-[#111827]">
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      !fleetOnly && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onFleetOnlyChange(false);
                      closeMenus();
                    }}
                  >
                    {t("toolbarFleetAll")}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-slate-50 dark:text-teal-100 dark:hover:bg-[#1A2234]",
                      fleetOnly && "bg-teal-50 font-medium dark:bg-teal-950/40"
                    )}
                    onClick={() => {
                      onFleetOnlyChange(true);
                      closeMenus();
                    }}
                  >
                    {t("toolbarFleetOnly")}
                  </button>
                </div>
              ) : null}
            </div>

            <div className="relative z-50">
              <button
                type="button"
                className={cn(
                  menuBtn,
                  (openMenu === "dates" || lastInvoiceStart.length > 0 || lastInvoiceEnd.length > 0) && menuBtnActive
                )}
                disabled={disabled}
                aria-expanded={openMenu === "dates"}
                onClick={() => setOpenMenu((menu) => (menu === "dates" ? null : "dates"))}
              >
                <CalendarDays className="h-3.5 w-3.5 text-teal-800 dark:text-teal-300" strokeWidth={1.5} />
                {t("toolbarLastInvoice")}
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
              </button>
              {openMenu === "dates" ? (
                <div
                  className="absolute right-0 top-full z-50 mt-1 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-[#243044] dark:bg-[#111827]"
                  role="dialog"
                  aria-label={t("toolbarLastInvoice")}
                >
                  <div className="grid grid-cols-1 gap-2">
                    <label htmlFor="customer-last-invoice-start" className="text-xs text-slate-500 dark:text-slate-400">
                      {t("lastInvoiceFrom")}
                    </label>
                    <input
                      id="customer-last-invoice-start"
                      type="date"
                      value={lastInvoiceStart}
                      onChange={(event) => onLastInvoiceStartChange(event.target.value)}
                      disabled={disabled}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                    />
                    <label htmlFor="customer-last-invoice-end" className="text-xs text-slate-500 dark:text-slate-400">
                      {t("lastInvoiceTo")}
                    </label>
                    <input
                      id="customer-last-invoice-end"
                      type="date"
                      value={lastInvoiceEnd}
                      onChange={(event) => onLastInvoiceEndChange(event.target.value)}
                      disabled={disabled}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
                    />
                  </div>
                  {lastInvoiceStart || lastInvoiceEnd ? (
                    <button
                      type="button"
                      className="mt-3 w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-[#243044] dark:text-slate-200 dark:hover:bg-[#1A2234]"
                      onClick={() => {
                        onLastInvoiceStartChange("");
                        onLastInvoiceEndChange("");
                      }}
                    >
                      {t("toolbarClearDates")}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              force3d
              disabled={disabled}
              onClick={onAddCustomer}
              className="gap-1.5"
            >
              <Plus size={14} strokeWidth={1.5} />
              {t("createButtonShort")}
            </Button>
          </div>
        </div>

        {hasChips ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-50 pt-3 dark:border-[#243044]/80">
            {statusScope === "active" ? (
              <FilterChip
                label={t("chipStatusActive")}
                removeAria={t("chipRemoveStatus")}
                onRemove={() => onStatusScopeChange("all")}
              />
            ) : null}
            {statusScope === "inactive" ? (
              <FilterChip
                label={t("chipStatusInactive")}
                removeAria={t("chipRemoveStatus")}
                onRemove={() => onStatusScopeChange("all")}
              />
            ) : null}
            {fleetOnly ? (
              <FilterChip
                label={t("chipFleetOnly")}
                removeAria={t("chipRemoveFleet")}
                onRemove={() => onFleetOnlyChange(false)}
              />
            ) : null}
            {selectedTagIds.length > 0 ? (
              <FilterChip
                label={t("chipTagsSelected", { count: selectedTagIds.length })}
                removeAria={t("chipRemoveTags")}
                onRemove={() => onSelectedTagIdsChange([])}
              />
            ) : null}
            {lastInvoiceStart.length > 0 || lastInvoiceEnd.length > 0 ? (
              <FilterChip
                label={t("chipLastInvoice")}
                removeAria={t("chipRemoveLastInvoice")}
                onRemove={() => {
                  onLastInvoiceStartChange("");
                  onLastInvoiceEndChange("");
                }}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
