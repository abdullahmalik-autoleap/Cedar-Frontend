"use client"; // Client: controlled color editor

import { useState } from "react";
import { useTranslations } from "next-intl";

import {
  isValidAppointmentHex,
  normalizeAppointmentColorHex,
} from "@/features/calendar/lib/appointment-catalog-colors";

const EDITOR_SWATCHES = [
  "#1B263B",
  "#C62828",
  "#AD1457",
  "#EF6C00",
  "#6A1B9A",
  "#1565C0",
  "#007A7A",
  "#2E7D32",
  "#00C19F",
  "#4E94C8",
] as const;

interface AppointmentCreateColorEditorFormProps {
  mode: "create" | "edit";
  initialLabel: string;
  initialValue: string;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (payload: { label: string; value: string }) => void;
}

export function AppointmentCreateColorEditorForm({
  mode,
  initialLabel,
  initialValue,
  isSaving,
  onCancel,
  onSave,
}: AppointmentCreateColorEditorFormProps) {
  const t = useTranslations("calendar.createAppointment.colors");
  const [label, setLabel] = useState(initialLabel);
  const [hexInput, setHexInput] = useState(() => normalizeAppointmentColorHex(initialValue));

  const normalized = normalizeAppointmentColorHex(hexInput);
  const hexValid = isValidAppointmentHex(normalized);
  const labelValid = label.trim().length > 0;

  const handleSave = () => {
    if (!labelValid || !hexValid || isSaving) {
      return;
    }
    onSave({ label: label.trim(), value: normalized });
  };

  return (
    <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 dark:border-teal-900/60 dark:bg-teal-950/30">
      <p className="mb-3 text-xs font-semibold text-teal-900 dark:text-teal-200">
        {mode === "create" ? t("editorCreateTitle") : t("editorEditTitle")}
      </p>
      <div className="space-y-3">
        <div>
          <label htmlFor="appt-color-name" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("fieldName")}
          </label>
          <input
            id="appt-color-name"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          />
          {!labelValid ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("nameRequired")}</p>
          ) : null}
        </div>
        <div>
          <span className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">{t("fieldHex")}</span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="color"
              value={hexValid ? normalized : "#000000"}
              onChange={(e) => setHexInput(normalizeAppointmentColorHex(e.target.value))}
              className="h-10 w-14 cursor-pointer rounded border border-gray-200 bg-white dark:border-gray-700"
              aria-label={t("swatchPickerAria")}
            />
            <input
              type="text"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              className="min-w-[7rem] flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {!hexValid ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("hexInvalid")}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EDITOR_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                className="h-7 w-7 rounded-full border border-black/10 focus-visible:outline focus-visible:ring-2 focus-visible:ring-teal-600"
                style={{ backgroundColor: c }}
                onClick={() => setHexInput(c)}
                aria-label={t("quickSwatchAria", { color: c })}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          {t("cancel")}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || !labelValid || !hexValid}
          className="inline-flex h-8 items-center rounded-lg border border-teal-700 bg-teal-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          {isSaving ? t("saving") : t("save")}
        </button>
      </div>
    </div>
  );
}
