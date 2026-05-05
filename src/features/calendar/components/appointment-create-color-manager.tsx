"use client"; // Client: dropdown color selection only

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import type { AppointmentCreateInitResponse } from "@/features/calendar/types";

import {
  buildAppointmentCatalogRows,
  normalizeAppointmentColorHex,
} from "@/features/calendar/lib/appointment-catalog-colors";

interface AppointmentCreateColorManagerProps {
  init: AppointmentCreateInitResponse | undefined;
  selectedColor: string;
  onSelectColor: (hex: string) => void;
}

export function AppointmentCreateColorManager({
  init,
  selectedColor,
  onSelectColor,
}: AppointmentCreateColorManagerProps) {
  const t = useTranslations("calendar.createAppointment.colors");
  const rows = useMemo(() => buildAppointmentCatalogRows(init), [init]);
  const options = useMemo(
    () =>
      rows.map((row) => {
        const hex = normalizeAppointmentColorHex(row.value);
        return {
          key: row.id ?? hex,
          label: row.label,
          hex,
        };
      }),
    [rows]
  );

  const normalizedSelected = normalizeAppointmentColorHex(selectedColor);
  const selectedOption =
    options.find((option) => option.hex.toLowerCase() === normalizedSelected.toLowerCase()) ?? null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
        <span
          className="h-5 w-5 shrink-0 rounded-full border border-black/10"
          style={{ backgroundColor: selectedOption?.hex ?? normalizedSelected }}
          aria-hidden
        />
        <select
          value={selectedOption?.hex ?? normalizedSelected}
          onChange={(e) => onSelectColor(normalizeAppointmentColorHex(e.target.value))}
          className="w-full bg-transparent text-sm text-gray-900 focus:outline-none dark:text-gray-100"
          aria-label={t("fieldHex")}
        >
          {options.length === 0 ? (
            <option value={normalizedSelected}>{normalizedSelected}</option>
          ) : (
            options.map((option) => (
              <option key={option.key} value={option.hex}>
                {option.label} ({option.hex})
              </option>
            ))
          )}
        </select>
      </div>
    </div>
  );
}
