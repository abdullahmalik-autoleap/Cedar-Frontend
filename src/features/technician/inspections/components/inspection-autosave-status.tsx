"use client"; // Client: renders autosave status with transitions

import { Check, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import type { AutosaveStatus } from "@/shared/hooks/use-debounced-autosave";

// ── Types ────────────────────────────────────────────

interface InspectionAutosaveStatusProps {
  status: AutosaveStatus;
}

// ── Component ────────────────────────────────────────

export const InspectionAutosaveStatus = ({ status }: InspectionAutosaveStatusProps) => {
  const t = useTranslations("techInspection");

  if (status === "idle") return null;

  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
        <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
        {t("autosaving")}
      </span>
    );
  }

  if (status === "saved") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-green-700">
        <Check className="h-3.5 w-3.5" />
        {t("autosaved")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-red-700">
      <span className="h-1.5 w-1.5 rounded-full bg-red-700" />
      {t("autosaveError")}
    </span>
  );
};
