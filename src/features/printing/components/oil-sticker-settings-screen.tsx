"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { useLocation } from "@/shared/providers/location-provider";

import { useOilStickerSettings, useUpdateOilStickerSettings } from "@/features/printing/hooks/use-oil-sticker-settings";
import { useOilStickerSizes } from "@/features/printing/hooks/use-oil-sticker-sizes";
import { PrintStickerDialog } from "@/features/printing/components/print-sticker-dialog";
import { ZplStickerPreview } from "@/features/printing/components/zpl-sticker-preview";
import {
  buildOilStickerSettingsForm,
  buildOilStickerSettingsUpdateBody,
  type OilStickerFormServiceInterval,
  type PrintStickerDialogSeed,
  type OilStickerSettingsForm,
} from "@/features/printing/types";

const PRINT_AGENT_RELEASES_URL = "https://github.com/autoleap-pm/cedar/releases";
const PRINT_AGENT_HELP_URL = "https://github.com/autoleap-pm/cedar/blob/main/docs/printing/print-agent-installation.md";
const PRINT_AGENT_MAC_DOWNLOAD_URL =
  "https://github.com/autoleap-pm/cedar/releases/latest/download/AutoLeap-Print-Agent.dmg";
const PRINT_AGENT_WINDOWS_DOWNLOAD_URL =
  "https://github.com/autoleap-pm/cedar/releases/latest/download/autoleap-print-agent-windows-amd64.exe";

export const OilStickerSettingsScreen = () => {
  const t = useTranslations("oilStickerSettings");
  const tCommon = useTranslations("common");
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const settingsQuery = useOilStickerSettings(selectedCompanyId, selectedShopId, locationLoading);
  const sizesQuery = useOilStickerSizes(selectedCompanyId, selectedShopId, locationLoading);
  const updateMutation = useUpdateOilStickerSettings(selectedCompanyId, selectedShopId);

  const [form, setForm] = useState<OilStickerSettingsForm | null>(null);
  const [testDialogOpen, setTestDialogOpen] = useState(false);

  useEffect(() => {
    if (!settingsQuery.data) return;
    const initial = buildOilStickerSettingsForm(settingsQuery.data);
    setForm(initial);
  }, [settingsQuery.data]);

  const selectedSticker = useMemo(() => {
    if (!form) return null;
    return form.stickers.find((item) => item._id === form.selectedStickerId) ?? form.stickers[0] ?? null;
  }, [form]);
  const activeStickerOptions = useMemo(() => {
    if (!form) return [];
    return form.stickers.map((sticker) => {
      const base = (sticker.stickerName || sticker.name || "").trim();
      return {
        label: base || t("unnamedSticker"),
        value: sticker._id ?? "",
      };
    });
  }, [form, t]);
  const labelTypeOptions = useMemo(() => {
    const discovered = new Set<string>(["blank label", "prePrinted label"]);
    form?.stickers.forEach((sticker) => {
      if (sticker.labelType) {
        discovered.add(sticker.labelType);
      }
    });
    return Array.from(discovered).map((value) => ({
      value,
      label: formatLabelType(value),
    }));
  }, [form]);
  const selectedStickerSize = useMemo(() => {
    if (!selectedSticker) return null;
    const sizes = sizesQuery.data?.sizes ?? [];
    const candidates = [selectedSticker.name, selectedSticker.stickerName, form?.defaultStickerSize]
      .map((value) => (value || "").trim())
      .filter(Boolean);

    for (const candidate of candidates) {
      const exact = sizes.find((size) => size.name === candidate || size.imageSize === candidate);
      if (exact) return exact;
    }
    return sizes.find((size) => size.name === form?.defaultStickerSize || size.imageSize === form?.defaultStickerSize) ?? null;
  }, [form?.defaultStickerSize, selectedSticker, sizesQuery.data?.sizes]);
  const prePrintedAreaOptions = useMemo(() => {
    const options = (selectedStickerSize?.prePrintedArea ?? []).map((item) => ({
      value: item.name,
      label: item.name,
    }));

    if (selectedSticker?.prePrintedArea && !options.some((item) => item.value === selectedSticker.prePrintedArea)) {
      options.unshift({
        value: selectedSticker.prePrintedArea,
        label: selectedSticker.prePrintedArea,
      });
    }
    return options;
  }, [selectedSticker?.prePrintedArea, selectedStickerSize?.prePrintedArea]);

  const isLoading = settingsQuery.isLoading || sizesQuery.isLoading;
  const isSaving = updateMutation.isPending;

  const persistSettings = async (showSuccessToast = true) => {
    if (!form) return;
    try {
      await updateMutation.mutateAsync(buildOilStickerSettingsUpdateBody(form));
      await settingsQuery.refetch();
      if (showSuccessToast) {
        toast.success(t("saveSuccess"));
      }
      return true;
    } catch {
      toast.error(t("saveError"));
      return false;
    }
  };

  const handleSave = async () => {
    await persistSettings(true);
  };

  const handlePrintTestSticker = async () => {
    const ok = await persistSettings(false);
    if (ok) {
      setTestDialogOpen(true);
    }
  };

  const updateSelectedSticker = (updater: (sticker: NonNullable<typeof selectedSticker>) => NonNullable<typeof selectedSticker>) => {
    if (!form || !selectedSticker?._id) return;
    const updatedSticker = updater(selectedSticker);
    setForm({
      ...form,
      stickers: form.stickers.map((item) => (item._id === selectedSticker._id ? updatedSticker : item)),
    });
  };
  const handleLabelTypeChange = (value: string) => {
    const isPrePrinted = value.toLowerCase().includes("pre");
    updateSelectedSticker((sticker) => ({
      ...sticker,
      labelType: value,
      prePrintedArea:
        isPrePrinted && !sticker.prePrintedArea ? (prePrintedAreaOptions[0]?.value ?? "") : isPrePrinted ? sticker.prePrintedArea : "",
    }));
  };
  const handlePrePrintedAreaChange = (value: string) => {
    updateSelectedSticker((sticker) => ({
      ...sticker,
      prePrintedArea: value,
    }));
  };

  const handleAddSticker = () => {
    if (!form) return;
    const id = crypto.randomUUID();
    const existingNames = new Set(form.stickers.map((sticker) => (sticker.stickerName || sticker.name || "").trim()));
    const nextStickerName = buildNextStickerName(t("newSticker"), existingNames);
    const nextSticker = {
      _id: id,
      name: nextStickerName,
      stickerName: nextStickerName,
      labelType: "blank label",
      prePrintedArea: "",
      stickerContent: {
        shopName: form.companyName,
        serviceMessage: form.serviceMessage,
        shopAddress: form.shopAddress,
        phoneNo: form.companyPhone,
        qrLink: "",
        actualUrlLink: "",
        isQRCodeEnabled: form.isQRCodeEnabled,
      },
      zplCodes: selectedSticker?.zplCodes ?? "",
      default: false,
    };

    setForm((prev) =>
      prev
        ? {
            ...prev,
            stickers: [...prev.stickers, nextSticker],
            selectedStickerId: id,
          }
        : prev
    );
  };

  const handleDeleteSticker = () => {
    if (!form || !selectedSticker?._id) return;
    const stickers = form.stickers.filter((item) => item._id !== selectedSticker._id);
    setForm({
      ...form,
      stickers,
      selectedStickerId: stickers[0]?._id ?? "",
    });
  };

  const updateInterval = (id: string, patch: Partial<OilStickerFormServiceInterval>) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            serviceIntervals: prev.serviceIntervals.map((item) => (item.id === id ? { ...item, ...patch } : item)),
          }
        : prev
    );
  };

  const addInterval = () => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            serviceIntervals: [
              ...prev.serviceIntervals,
              {
                id: crypto.randomUUID(),
                timeInMonths: "",
                distanceInMiles: "",
                distanceInKM: "",
              },
            ],
          }
        : prev
    );
  };

  const removeInterval = (id: string) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            serviceIntervals: prev.serviceIntervals.filter((item) => item.id !== id),
          }
        : prev
    );
  };

  if (isLoading || !form) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">{tCommon("loading")}</p>
      </div>
    );
  }

  const firstInterval = form.serviceIntervals[0];
  const previewMileage =
    form.mileageMeasuringUnit === "mi" ? (firstInterval?.distanceInMiles ?? "") : (firstInterval?.distanceInKM ?? "");
  const previewDate = buildFutureDateFromMonths(firstInterval?.timeInMonths ?? "");
  const seed: PrintStickerDialogSeed = {
    oilChange: {
      shopName: form.companyName,
      shopPhone: form.companyPhone,
      oilType: form.serviceMessage,
      nextMileage: previewMileage,
      nextDate: previewDate,
    },
  };

  return (
    <>
      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <header className="mb-5">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{t("title")}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("subtitle")}</p>
        </header>

      <section className="mb-5 rounded-lg border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/20">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-blue-900 dark:text-blue-200">{t("installTitle")}</h2>
            <p className="text-xs text-blue-800 dark:text-blue-300">{t("installSubtitle")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={PRINT_AGENT_MAC_DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {t("downloadMac")}
            </a>
            <a
              href={PRINT_AGENT_WINDOWS_DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {t("downloadWindows")}
            </a>
            <a
              href={PRINT_AGENT_HELP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {t("installHelp")}
            </a>
            <a
              href={PRINT_AGENT_RELEASES_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {t("allReleases")}
            </a>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-blue-200 bg-white/80 p-3 dark:border-blue-900/50 dark:bg-blue-950/10">
            <p className="mb-2 text-sm font-semibold text-blue-900 dark:text-blue-200">{t("installMacTitle")}</p>
            <ol className="list-decimal space-y-1 pl-5 text-xs text-blue-900 dark:text-blue-300">
              <li>{t("installMacStep1")}</li>
              <li>{t("installMacStep2")}</li>
              <li>{t("installMacStep3")}</li>
            </ol>
          </div>

          <div className="rounded-md border border-blue-200 bg-white/80 p-3 dark:border-blue-900/50 dark:bg-blue-950/10">
            <p className="mb-2 text-sm font-semibold text-blue-900 dark:text-blue-200">{t("installWindowsTitle")}</p>
            <ol className="list-decimal space-y-1 pl-5 text-xs text-blue-900 dark:text-blue-300">
              <li>{t("installWindowsStep1")}</li>
              <li>{t("installWindowsStep2")}</li>
              <li>{t("installWindowsStep3")}</li>
            </ol>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("stickerInformation")}</h2>
          <Field label={t("companyName")} value={form.companyName} onChange={(value) => setForm({ ...form, companyName: value })} />
          <Field label={t("companyPhone")} value={form.companyPhone} onChange={(value) => setForm({ ...form, companyPhone: value })} />
          <Field label={t("shopAddress")} value={form.shopAddress} onChange={(value) => setForm({ ...form, shopAddress: value })} />
          <Field label={t("serviceMessage")} value={form.serviceMessage} onChange={(value) => setForm({ ...form, serviceMessage: value })} />
          <SelectField
            label={t("mileageUnit")}
            value={form.mileageMeasuringUnit}
            onChange={(value) => setForm({ ...form, mileageMeasuringUnit: value as "km" | "mi" })}
            options={[
              { label: t("unitKm"), value: "km" },
              { label: t("unitMi"), value: "mi" },
            ]}
          />
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={form.isQRCodeEnabled}
              onChange={(event) => setForm({ ...form, isQRCodeEnabled: event.target.checked })}
            />
            {t("enableQr")}
          </label>
        </section>

        <section className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("savedStickers")}</h2>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={handleAddSticker}>{t("addSticker")}</Button>
              <Button type="button" variant="secondary" onClick={handleDeleteSticker} disabled={!selectedSticker?._id}>
                {t("deleteSticker")}
              </Button>
            </div>
          </div>
          <SelectField
            label={t("activeSticker")}
            value={form.selectedStickerId}
            onChange={(value) => setForm({ ...form, selectedStickerId: value })}
            options={activeStickerOptions}
          />
          {selectedSticker ? (
            <div className="grid gap-3 md:grid-cols-3">
              <Field
                label={t("stickerName")}
                value={selectedSticker.stickerName || selectedSticker.name || ""}
                onChange={(value) =>
                  updateSelectedSticker((sticker) => ({
                    ...sticker,
                    stickerName: value,
                    name: value || sticker.name,
                  }))
                }
              />
              <SelectField
                label={t("labelType")}
                value={selectedSticker.labelType || ""}
                onChange={handleLabelTypeChange}
                options={labelTypeOptions}
              />
              <SelectField
                label={t("prePrintedArea")}
                value={selectedSticker.prePrintedArea || ""}
                onChange={handlePrePrintedAreaChange}
                options={prePrintedAreaOptions}
              />
            </div>
          ) : null}
        </section>

        <section className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("stickerPreview")}</h2>
          <ZplStickerPreview
            form={form}
            selectedSticker={selectedSticker}
            sizesResponse={sizesQuery.data}
            previewDate={previewDate}
            previewMileage={previewMileage}
          />
        </section>

        <section className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("serviceIntervals")}</h2>
            <Button type="button" variant="secondary" onClick={addInterval}>
              {t("addInterval")}
            </Button>
          </div>
          <div className="space-y-2">
            {form.serviceIntervals.map((interval) => (
              <div key={interval.id} className="grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]">
                <Field label={t("months")} value={interval.timeInMonths} onChange={(value) => updateInterval(interval.id, { timeInMonths: value })} />
                <Field label={t("distanceKm")} value={interval.distanceInKM} onChange={(value) => updateInterval(interval.id, { distanceInKM: value })} />
                <Field label={t("distanceMi")} value={interval.distanceInMiles} onChange={(value) => updateInterval(interval.id, { distanceInMiles: value })} />
                <Button type="button" variant="secondary" onClick={() => removeInterval(interval.id)} className="self-end">
                  {t("remove")}
                </Button>
              </div>
            ))}
          </div>
        </section>
      </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => void handlePrintTestSticker()} disabled={isSaving}>
            {t("printTestSticker")}
          </Button>
          <Button type="button" onClick={() => void handleSave()} disabled={isSaving}>
            {isSaving ? t("saving") : t("save")}
          </Button>
        </div>
      </div>
      <PrintStickerDialog
        open={testDialogOpen}
        onClose={() => setTestDialogOpen(false)}
        template="oil_change"
        seed={seed}
      />
    </>
  );
};

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

const Field = ({ label, value, onChange }: FieldProps) => (
  <label className="block">
    <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{label}</span>
    <input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
    />
  </label>
);

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}

const SelectField = ({ label, value, onChange, options }: SelectFieldProps) => (
  <label className="block">
    <span className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
    >
      {!options.some((option) => option.value === value) ? <option value={value}>{value}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

function buildFutureDateFromMonths(monthsRaw: string): string {
  const months = Number(monthsRaw);
  if (!Number.isFinite(months) || months <= 0) {
    return "";
  }
  const target = new Date();
  target.setMonth(target.getMonth() + months);
  const yyyy = String(target.getFullYear());
  const mm = String(target.getMonth() + 1).padStart(2, "0");
  const dd = String(target.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function buildNextStickerName(baseName: string, existingNames: Set<string>): string {
  let index = existingNames.size + 1;
  let candidate = `${baseName} ${index}`;
  while (existingNames.has(candidate)) {
    index += 1;
    candidate = `${baseName} ${index}`;
  }
  return candidate;
}

function formatLabelType(value: string): string {
  if (!value) return value;
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(" ")
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1).toLowerCase())
    .join(" ");
}
