"use client"; // Client: TanStack Query, form state

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

import { getVehicleEnginesByYearMakeModelTrim, getVehicleTrimsByYearMakeModel } from "../lib/mock-api";

import { usePartLookupPositions } from "../hooks/use-part-lookup-search";

// ── Types ────────────────────────────────────────────
export interface LaborTimeContextVehicle {
  year?: number | string;
  make?: string;
  model?: string;
  engine?: string;
}

export interface LaborTimeContext {
  position?: string;
  positionId?: number;
  operation?: string;
  trim?: string;
  engine?: string;
}

export interface LaborTimeContextDialogLabels {
  title: string;
  description: string;
  close: string;
  confirm: string;
  naOption: string;
  positionLabel: string;
  operationLabel: string;
  trimLabel: string;
  engineLabel: string;
  engineNeedsTrimHint: string;
  loading: string;
}

const OPERATION_OPTIONS = ["Remove & Replace", "Inspect", "Install", "Overhaul"] as const;

interface LaborTimeContextDialogProps {
  open: boolean;
  partTerminologyId: number;
  vehicle: LaborTimeContextVehicle | null;
  companyId: string | null;
  shopId: string | null;
  labels: LaborTimeContextDialogLabels;
  onConfirm: (ctx: LaborTimeContext) => void;
  onCancel: () => void;
}

// ── Component ────────────────────────────────────────
export const LaborTimeContextDialog = ({
  open,
  partTerminologyId,
  vehicle,
  companyId,
  shopId,
  labels,
  onConfirm,
  onCancel,
}: LaborTimeContextDialogProps) => {
  const [positionSelection, setPositionSelection] = useState<string>("");
  const [operationSelection, setOperationSelection] = useState<string>("");
  const [trimSelection, setTrimSelection] = useState<string>("");
  const [engineSelection, setEngineSelection] = useState<string>("");

  const autoSkipDoneRef = useRef(false);
  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const year = vehicle?.year != null ? String(vehicle.year).trim() : "";
  const make = typeof vehicle?.make === "string" ? vehicle.make.trim() : "";
  const model = typeof vehicle?.model === "string" ? vehicle.model.trim() : "";
  const ymmOk = year.length > 0 && make.length > 0 && model.length > 0;
  const engineKnown = Boolean(
    vehicle?.engine && typeof vehicle.engine === "string" && vehicle.engine.trim().length > 0
  );

  const { data: positions = [], isLoading: positionsLoading } = usePartLookupPositions(
    open && partTerminologyId > 0 ? partTerminologyId : null
  );

  const { data: trims = [], isLoading: trimsLoading } = useQuery({
    queryKey: ["labor-time-context-trims", year, make, model, companyId, shopId],
    queryFn: () => getVehicleTrimsByYearMakeModel(year, make, model, companyId, shopId),
    enabled: open && ymmOk,
    staleTime: 5 * 60 * 1000,
  });

  const trimForEngines = trimSelection.length > 0 ? trimSelection : null;

  const { data: engines = [], isLoading: enginesLoading } = useQuery({
    queryKey: ["labor-time-context-engines", year, make, model, trimForEngines, companyId, shopId],
    queryFn: () =>
      getVehicleEnginesByYearMakeModelTrim(year, make, model, trimForEngines!, companyId, shopId),
    enabled: open && ymmOk && trimForEngines != null && !engineKnown,
    staleTime: 5 * 60 * 1000,
  });

  const hasPositionOptions = positions.length > 0;
  const hasTrimOptions = ymmOk && trims.length > 0;
  const showEngineField = !engineKnown && hasTrimOptions && trimForEngines != null;

  const initialLoading = positionsLoading || (ymmOk && trimsLoading);

  const shouldAutoSkip =
    open && !initialLoading && !hasPositionOptions && !hasTrimOptions && engineKnown;

  const showForm = open && !initialLoading && !shouldAutoSkip;

  useEffect(() => {
    if (!open) {
      autoSkipDoneRef.current = false;
      setPositionSelection("");
      setOperationSelection("");
      setTrimSelection("");
      setEngineSelection("");
      return;
    }
    autoSkipDoneRef.current = false;
    setPositionSelection("");
    setOperationSelection("");
    setTrimSelection("");
    setEngineSelection("");
  }, [open, partTerminologyId]);

  useEffect(() => {
    if (!shouldAutoSkip || autoSkipDoneRef.current) return;
    autoSkipDoneRef.current = true;
    onConfirmRef.current({});
  }, [shouldAutoSkip]);

  useEffect(() => {
    setEngineSelection("");
  }, [trimSelection]);

  const selectClass =
    "h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base font-medium text-slate-900 shadow-xs outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100";

  const labelClass = "mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100";

  const buildContext = (): LaborTimeContext => {
    const ctx: LaborTimeContext = {};
    if (positionSelection.length > 0) {
      const pid = Number(positionSelection);
      if (Number.isFinite(pid)) {
        const pos = positions.find((p) => p.positionId === pid);
        ctx.positionId = pid;
        ctx.position = pos?.position;
      }
    }
    if (operationSelection.length > 0) {
      ctx.operation = operationSelection;
    }
    if (trimSelection.length > 0) {
      ctx.trim = trimSelection;
    }
    if (showEngineField && engineSelection.length > 0) {
      ctx.engine = engineSelection;
    }
    return ctx;
  };

  const handleConfirm = () => {
    onConfirm(buildContext());
  };

  const canConfirm = !initialLoading && !shouldAutoSkip;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-4 py-6 dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="labor-ctx-title"
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-label={labels.close} onClick={onCancel} />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl dark:border-[#243044] dark:bg-[#111827]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-[#1A2234]">
          <h3 id="labor-ctx-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {labels.title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-400 dark:hover:bg-[#1A2234]"
            aria-label={labels.close}
            title={labels.close}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="px-4 py-3">
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">{labels.description}</p>
          {initialLoading ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">{labels.loading}</p>
          ) : shouldAutoSkip ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{labels.loading}</p>
          ) : showForm ? (
            <div className="space-y-4">
              {hasPositionOptions ? (
                <div>
                  <label htmlFor="labor-ctx-position" className={labelClass}>
                    {labels.positionLabel}
                  </label>
                  <select
                    id="labor-ctx-position"
                    className={selectClass}
                    value={positionSelection}
                    onChange={(e) => setPositionSelection(e.target.value)}
                  >
                    <option value="">{labels.naOption}</option>
                    {positions.map((p) => (
                      <option key={p.positionId} value={String(p.positionId)}>
                        {p.position}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div>
                <label htmlFor="labor-ctx-operation" className={labelClass}>
                  {labels.operationLabel}
                </label>
                <select
                  id="labor-ctx-operation"
                  className={selectClass}
                  value={operationSelection}
                  onChange={(e) => setOperationSelection(e.target.value)}
                >
                  <option value="">{labels.naOption}</option>
                  {OPERATION_OPTIONS.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>
              </div>

              {hasTrimOptions ? (
                <div>
                  <label htmlFor="labor-ctx-trim" className={labelClass}>
                    {labels.trimLabel}
                  </label>
                  <select
                    id="labor-ctx-trim"
                    className={selectClass}
                    value={trimSelection}
                    onChange={(e) => setTrimSelection(e.target.value)}
                  >
                    <option value="">{labels.naOption}</option>
                    {trims.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {showEngineField ? (
                <div>
                  <label htmlFor="labor-ctx-engine" className={labelClass}>
                    {labels.engineLabel}
                  </label>
                  {enginesLoading ? (
                    <p className="text-xs text-slate-500">{labels.loading}</p>
                  ) : engines.length === 0 ? (
                    <p className="text-xs text-slate-500">{labels.engineNeedsTrimHint}</p>
                  ) : (
                    <select
                      id="labor-ctx-engine"
                      className={selectClass}
                      value={engineSelection}
                      onChange={(e) => setEngineSelection(e.target.value)}
                    >
                      <option value="">{labels.naOption}</option>
                      {engines.map((en) => (
                        <option key={en} value={en}>
                          {en}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3 dark:border-[#1A2234]">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-[#1A2234]"
          >
            {labels.close}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="inline-flex h-9 items-center rounded-full bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {labels.confirm}
          </button>
        </div>
      </div>
    </div>
  );
};
