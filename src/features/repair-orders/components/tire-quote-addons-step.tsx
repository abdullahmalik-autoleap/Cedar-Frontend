"use client";

import { useMemo } from "react";

import type { CatalogServiceLineItem } from "../lib/mock-types";

import type { TireQuoteSelectedAddOn } from "../hooks/use-tire-quote-state";

interface TireQuoteAddOnsLabels {
  title: string;
  hint: string;
  noAddOns: string;
  includeService: string;
}

interface TireQuoteAddOnsStepProps {
  labels: TireQuoteAddOnsLabels;
  addOns: TireQuoteSelectedAddOn[];
  getItemKey: (item: CatalogServiceLineItem) => string;
  onToggleService: (serviceId: string) => void;
  onToggleItem: (serviceId: string, itemId: string) => void;
}

function isRealService(addOn: TireQuoteSelectedAddOn): boolean {
  const title = (addOn.service.title ?? "").toLowerCase().trim();
  if (title === "no add-ons" || title === "no add ons" || title === "none") return false;
  if (addOn.items.length === 0 && !addOn.service.title?.trim()) return false;
  return true;
}

export const TireQuoteAddOnsStep = ({
  labels,
  addOns,
  getItemKey,
  onToggleService,
  onToggleItem,
}: TireQuoteAddOnsStepProps) => {
  const realAddOns = useMemo(() => addOns.filter(isRealService), [addOns]);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{labels.title}</h3>
        <p className="mt-1 text-xs text-slate-600">{labels.hint}</p>
      </div>
      {realAddOns.length === 0 ? (
        <p className="text-xs text-slate-500">{labels.noAddOns}</p>
      ) : (
        realAddOns.map((addOn) => (
          <section
            key={addOn.service._id}
            className={`rounded-lg border bg-white transition-colors ${
              addOn.enabled ? "border-teal-200" : "border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">{addOn.service.title ?? "Add-on service"}</p>
                <p className="text-xs text-slate-500">{addOn.service.category?.name ?? "Tires"}</p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={addOn.enabled}
                  onChange={() => onToggleService(addOn.service._id)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                />
                <span>{labels.includeService}</span>
              </label>
            </div>
            <div className={`space-y-1 p-3 ${!addOn.enabled ? "opacity-50" : ""}`}>
              {addOn.items.map((item) => {
                const key = getItemKey(item);
                const checked = addOn.selectedItemKeys.includes(key);
                const count = typeof item.count === "number" ? item.count : 1;
                const price = typeof item.price === "number" ? item.price : 0;
                return (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-md px-1 py-1 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!addOn.enabled}
                        onChange={() => onToggleItem(addOn.service._id, key)}
                        className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                      />
                      <span>{item.title}</span>
                      {count > 1 ? (
                        <span className="font-mono text-[10px] text-slate-400">x{count}</span>
                      ) : null}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-800">
                      ${(price * count).toFixed(2)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
};
