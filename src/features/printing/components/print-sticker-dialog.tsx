"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { EntityManagementFlyout } from "@/shared/components/layout/entity-management-flyout";
import { Button } from "@/shared/components/ui/button";
import { useLocation } from "@/shared/providers/location-provider";

import { useOilChangeSticker } from "@/features/printing/hooks/use-oil-change-sticker";
import { useOilStickerSettings } from "@/features/printing/hooks/use-oil-sticker-settings";
import { useOilStickerSizes } from "@/features/printing/hooks/use-oil-sticker-sizes";
import { usePrintAgent } from "@/features/printing/hooks/use-print-agent";
import { useTireStorageSticker } from "@/features/printing/hooks/use-tire-storage-sticker";
import { renderOilStickerZpl, resolveOilTemplateVariant } from "@/features/printing/lib/zpl-render";
import type { PrintStickerDialogSeed, StickerTemplate } from "@/features/printing/types";

import { PrinterStatusIndicator } from "./printer-status-indicator";

const MANUAL_IP_VALUE = "__manual__";

interface PrintStickerDialogProps {
  open: boolean;
  onClose: () => void;
  template: StickerTemplate;
  seed?: PrintStickerDialogSeed;
}

export const PrintStickerDialog = ({ open, onClose, template, seed }: PrintStickerDialogProps) => {
  const t = useTranslations("printing");
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const oilSettings = useOilStickerSettings(
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    open && template === "oil_change"
  );
  const oilSizes = useOilStickerSizes(
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    open && template === "oil_change"
  );
  const {
    printers,
    isLoading,
    isPrinting,
    connected,
    error,
    refreshPrinters,
    printRaw,
    printTemplate,
  } = usePrintAgent();
  const { values: oilValues, setValue: setOilValue } = useOilChangeSticker(seed?.oilChange);
  const { values: tireValues, setValue: setTireValue } = useTireStorageSticker(seed?.tireStorage);
  const [selectedPrinter, setSelectedPrinter] = useState("");
  const [manualIp, setManualIp] = useState("");

  const isManualMode = selectedPrinter === MANUAL_IP_VALUE;

  useEffect(() => {
    if (!open) return;
    void refreshPrinters();
  }, [open, refreshPrinters]);

  useEffect(() => {
    const firstPrinter = printers[0];
    if (!selectedPrinter && firstPrinter) {
      setSelectedPrinter(firstPrinter.name);
    }
  }, [printers, selectedPrinter]);

  const activePrinter = useMemo(
    () => printers.find((printer) => printer.name === selectedPrinter) ?? null,
    [printers, selectedPrinter]
  );

  const resolvedAddress = isManualMode
    ? manualIp.trim()
    : activePrinter?.connection === "network"
      ? activePrinter.address
      : undefined;

  const defaultOilSticker = useMemo(() => {
    const advanced = oilSettings.data?.appsettings.advancedPrintOilStickerSettings?.printOilStickerSettings;
    if (!advanced) return null;
    return advanced.stickers.find((item) => item.default) ?? advanced.stickers[0] ?? null;
  }, [oilSettings.data]);

  const mileageUnit = oilSettings.data?.appsettings.mileageMeasuringUnit === "mi" ? "mi" : "km";

  const intervalPresets = useMemo(() => {
    const intervals =
      oilSettings.data?.appsettings.advancedPrintOilStickerSettings?.printOilStickerSettings.serviceIntervals ?? [];
    return intervals;
  }, [oilSettings.data]);

  useEffect(() => {
    if (!open || template !== "oil_change") return;
    if (!defaultOilSticker) return;
    const appsettings = oilSettings.data?.appsettings.printOilStickerSettings;
    const sticker = defaultOilSticker.stickerContent;
    setOilValue("shopName", appsettings?.companyName ?? sticker.shopName ?? "");
    setOilValue("shopPhone", appsettings?.companyPhone ?? sticker.phoneNo ?? "");
    setOilValue("oilType", sticker.serviceMessage ?? "");
  }, [defaultOilSticker, oilSettings.data, open, setOilValue, template]);

  const handleApplyIntervalPreset = (monthsRaw: string | number, distanceRaw: string | number | undefined) => {
    const months = Number(monthsRaw);
    const distance = distanceRaw == null ? "" : String(distanceRaw);

    const target = new Date();
    if (Number.isFinite(months)) {
      target.setMonth(target.getMonth() + months);
    }
    const yyyy = String(target.getFullYear());
    const mm = String(target.getMonth() + 1).padStart(2, "0");
    const dd = String(target.getDate()).padStart(2, "0");
    setOilValue("nextDate", `${yyyy}-${mm}-${dd}`);
    setOilValue("nextMileage", distance);
  };

  const handlePrint = async () => {
    if (!selectedPrinter) {
      toast.error(t("printerRequired"));
      return;
    }

    if (isManualMode && !manualIp.trim()) {
      toast.error(t("printerRequired"));
      return;
    }

    let vars: Record<string, string>;
    if (template === "oil_change") {
      vars = {
        shop_name: oilValues.shopName,
        shop_phone: oilValues.shopPhone,
        next_date: oilValues.nextDate,
        next_mileage: oilValues.nextMileage,
        oil_type: oilValues.oilType,
      };
    } else {
      vars = {
        shop_name: tireValues.shopName,
        customer_name: tireValues.customerName,
        vehicle: tireValues.vehicle,
        tire_description: tireValues.tireDescription,
        storage_location: tireValues.storageLocation,
        date_stored: tireValues.dateStored,
        pickup_date: tireValues.pickupDate,
        barcode_data: tireValues.barcodeData,
      };
    }

    try {
      if (template === "oil_change") {
        const appsettings = oilSettings.data?.appsettings.printOilStickerSettings;
        const selectedSize = appsettings?.defaultStickerSize;
        const sizeDef =
          oilSizes.data?.sizes.find((item) => item.name === selectedSize || item.imageSize === selectedSize) ?? null;
        const headerType = appsettings?.headerType ?? "default";
        const templateVariant = resolveOilTemplateVariant(sizeDef?.template ?? [], headerType, defaultOilSticker?.prePrintedArea);
        const stickerQr = defaultOilSticker?.stickerContent.actualUrlLink || defaultOilSticker?.stickerContent.qrLink || "";
        const zplBase = defaultOilSticker?.stickerContent.isQRCodeEnabled ? templateVariant?.qrZplCode : templateVariant?.zplCode;
        const fallbackZpl = defaultOilSticker?.zplCodes;
        const zplTemplate = zplBase || fallbackZpl;

        if (zplTemplate) {
          const rendered = renderOilStickerZpl(zplTemplate, {
            shopName: oilValues.shopName,
            location: defaultOilSticker?.stickerContent.shopAddress ?? "",
            phone: oilValues.shopPhone,
            labelTitle: oilValues.oilType,
            date: oilValues.nextDate,
            mileage: oilValues.nextMileage,
            qrCode: stickerQr,
          });

          await printRaw({
            printer: isManualMode ? `manual-${manualIp.trim()}` : selectedPrinter,
            address: resolvedAddress,
            data: rendered,
          });
        } else {
          await printTemplate({
            printer: isManualMode ? `manual-${manualIp.trim()}` : selectedPrinter,
            address: resolvedAddress,
            template,
            vars,
          });
        }
      } else {
        await printTemplate({
          printer: isManualMode ? `manual-${manualIp.trim()}` : selectedPrinter,
          address: resolvedAddress,
          template,
          vars,
        });
      }
      toast.success(t("printSuccess"));
      onClose();
    } catch {
      toast.error(t("printError"));
    }
  };

  return (
    <EntityManagementFlyout
      open={open}
      onClose={onClose}
      titleId="print-sticker-title"
      title={template === "oil_change" ? t("oilTitle") : t("tireTitle")}
      description={t("subtitle")}
      headerActions={
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          aria-label={t("close")}
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mb-4 flex items-center justify-between">
            <PrinterStatusIndicator connected={connected} />
            <Button type="button" variant="secondary" onClick={() => void refreshPrinters()} disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t("scanningNetwork")}
                </span>
              ) : (
                t("refreshPrinters")
              )}
            </Button>
          </div>

          <label className="mb-2 block">
            <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t("printerLabel")}
            </span>
            <select
              value={selectedPrinter}
              onChange={(event) => setSelectedPrinter(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {printers.length === 0 && !isManualMode ? (
                <option value="">{t("noPrinters")}</option>
              ) : (
                printers.map((printer) => (
                  <option key={printer.name} value={printer.name}>
                    {printer.name}{printer.connection === "network" ? ` (${printer.address})` : ""}
                  </option>
                ))
              )}
              <option value={MANUAL_IP_VALUE}>{t("manualIpOption")}</option>
            </select>
          </label>

          {activePrinter ? (
            <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
              <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                activePrinter.connection === "network"
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                  : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              }`}>
                {activePrinter.connection === "network" ? t("networkBadge") : t("localBadge")}
              </span>
              {activePrinter.address ? (
                <span className="ml-2">{activePrinter.address}:9100</span>
              ) : null}
            </p>
          ) : null}

          {isManualMode ? (
            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("manualIpLabel")}
              </span>
              <input
                type="text"
                value={manualIp}
                onChange={(event) => setManualIp(event.target.value)}
                placeholder={t("manualIpPlaceholder")}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
              />
            </label>
          ) : null}

          {template === "oil_change" ? (
            <div className="grid gap-3">
              <Field label={t("shopName")} value={oilValues.shopName} onChange={(value) => setOilValue("shopName", value)} />
              <Field label={t("shopPhone")} value={oilValues.shopPhone} onChange={(value) => setOilValue("shopPhone", value)} />
              <Field type="date" label={t("nextDate")} value={oilValues.nextDate} onChange={(value) => setOilValue("nextDate", value)} />
              <Field label={t("nextMileage")} value={oilValues.nextMileage} onChange={(value) => setOilValue("nextMileage", value)} />
              <Field label={t("oilType")} value={oilValues.oilType} onChange={(value) => setOilValue("oilType", value)} />

              {intervalPresets.length > 0 ? (
                <div className="mt-1">
                  <p className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-300">{t("intervalPresets")}</p>
                  <div className="flex flex-wrap gap-2">
                    {intervalPresets.map((interval) => {
                      const distance =
                        mileageUnit === "mi" ? interval.distanceInMiles ?? "" : interval.distanceInKM ?? "";
                      return (
                        <Button
                          key={interval._id ?? `${interval.timeInMonths}-${distance}`}
                          type="button"
                          variant="secondary"
                          className="h-8 px-2.5 text-xs"
                          onClick={() => handleApplyIntervalPreset(interval.timeInMonths, distance)}
                        >
                          {interval.timeInMonths} {t("monthsShort")} / {distance} {mileageUnit}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-3">
              <Field label={t("shopName")} value={tireValues.shopName} onChange={(value) => setTireValue("shopName", value)} />
              <Field label={t("customerName")} value={tireValues.customerName} onChange={(value) => setTireValue("customerName", value)} />
              <Field label={t("vehicle")} value={tireValues.vehicle} onChange={(value) => setTireValue("vehicle", value)} />
              <Field label={t("tireDescription")} value={tireValues.tireDescription} onChange={(value) => setTireValue("tireDescription", value)} />
              <Field label={t("storageLocation")} value={tireValues.storageLocation} onChange={(value) => setTireValue("storageLocation", value)} />
              <Field type="date" label={t("dateStored")} value={tireValues.dateStored} onChange={(value) => setTireValue("dateStored", value)} />
              <Field type="date" label={t("pickupDate")} value={tireValues.pickupDate} onChange={(value) => setTireValue("pickupDate", value)} />
              <Field label={t("barcodeData")} value={tireValues.barcodeData} onChange={(value) => setTireValue("barcodeData", value)} />
            </div>
          )}

          {error ? (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-300">
              {error}
            </p>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button
              type="button"
              onClick={() => void handlePrint()}
              disabled={isPrinting || isLoading || !selectedPrinter}
            >
              {isPrinting ? t("printing") : t("printButton")}
            </Button>
          </div>
        </div>
      </div>
    </EntityManagementFlyout>
  );
};

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date";
}

const Field = ({ label, value, onChange, type = "text" }: FieldProps) => (
  <label className="block">
    <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
    <input
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
    />
  </label>
);
