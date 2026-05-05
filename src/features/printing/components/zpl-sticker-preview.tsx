"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { useZplPreview } from "@/features/printing/hooks/use-zpl-preview";
import { renderOilStickerZpl, resolveOilTemplateVariant } from "@/features/printing/lib/zpl-render";
import type { OilStickerSettingsForm, OilStickerSize, OilStickerSizesResponse, SavedOilSticker } from "@/features/printing/types";

interface ZplStickerPreviewProps {
  form: OilStickerSettingsForm;
  selectedSticker: SavedOilSticker | null;
  sizesResponse?: OilStickerSizesResponse;
  previewDate: string;
  previewMileage: string;
}

export const ZplStickerPreview = ({
  form,
  selectedSticker,
  sizesResponse,
  previewDate,
  previewMileage,
}: ZplStickerPreviewProps) => {
  const t = useTranslations("oilStickerSettings");
  const sizeDef = useMemo(
    () => findStickerSizeDefinition(sizesResponse?.sizes ?? [], selectedSticker, form.defaultStickerSize),
    [form.defaultStickerSize, selectedSticker, sizesResponse?.sizes]
  );

  const dimensions = useMemo(() => {
    const sizeLabel = sizeDef?.imageSize || sizeDef?.name || form.defaultStickerSize;
    return parseStickerDimensions(sizeLabel);
  }, [form.defaultStickerSize, sizeDef?.imageSize, sizeDef?.name]);
  const previewFrame = useMemo(() => {
    const maxWidthPx = 460;
    const maxHeightPx = 220;
    const pixelsPerInch = 180;
    const naturalWidth = dimensions.width * pixelsPerInch;
    const naturalHeight = dimensions.height * pixelsPerInch;
    const scale = Math.min(1, maxWidthPx / naturalWidth, maxHeightPx / naturalHeight);

    return {
      width: Math.round(naturalWidth * scale),
      height: Math.round(naturalHeight * scale),
    };
  }, [dimensions.height, dimensions.width]);

  const renderedZpl = useMemo(() => {
    if (!selectedSticker) return null;

    const variant = resolveOilTemplateVariant(sizeDef?.template ?? [], form.headerType, selectedSticker.prePrintedArea);
    const qrCode = selectedSticker.stickerContent.actualUrlLink || selectedSticker.stickerContent.qrLink || "";
    const zplTemplate = form.isQRCodeEnabled ? variant?.qrZplCode || variant?.zplCode : variant?.zplCode;
    const resolvedTemplate = zplTemplate || selectedSticker.zplCodes;
    if (!resolvedTemplate) return null;

    return renderOilStickerZpl(resolvedTemplate, {
      shopName: form.companyName,
      location: form.shopAddress,
      phone: form.companyPhone,
      labelTitle: form.serviceMessage,
      date: previewDate,
      mileage: previewMileage,
      qrCode,
    });
  }, [
    form.companyName,
    form.companyPhone,
    form.headerType,
    form.isQRCodeEnabled,
    form.serviceMessage,
    form.shopAddress,
    previewDate,
    previewMileage,
    selectedSticker,
    sizeDef?.template,
  ]);

  const { imageUrl, isLoading, error } = useZplPreview({
    zpl: renderedZpl ?? "",
    widthInches: dimensions.width,
    heightInches: dimensions.height,
    enabled: Boolean(renderedZpl),
  });

  if (!renderedZpl) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-600 dark:bg-gray-800/40 dark:text-gray-300">
        {t("previewNoTemplate")}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-800/40">
      <div
        className="mx-auto"
        style={{
          width: `${previewFrame.width}px`,
          height: `${previewFrame.height}px`,
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={t("stickerPreview")}
            className="h-full w-full rounded-md border border-gray-300 bg-white object-contain shadow-sm dark:border-gray-600"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-md border border-gray-300 bg-white text-xs text-gray-500 shadow-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-400">
            {isLoading ? t("previewLoading") : t("previewNoTemplate")}
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-2 text-center text-xs text-amber-700 dark:text-amber-300">
          {t("previewError")} ({error})
        </p>
      ) : null}
    </div>
  );
};

function findStickerSizeDefinition(
  sizes: OilStickerSize[],
  selectedSticker: SavedOilSticker | null,
  defaultStickerSize: string
): OilStickerSize | null {
  const candidates = [selectedSticker?.name, selectedSticker?.stickerName, defaultStickerSize]
    .map((value) => (value || "").trim())
    .filter(Boolean);

  for (const candidate of candidates) {
    const match = sizes.find((size) => size.name === candidate || size.imageSize === candidate);
    if (match) {
      return match;
    }
  }

  return null;
}

function parseStickerDimensions(raw: string): { width: number; height: number } {
  const match = raw.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (!match) {
    return { width: 2.25, height: 1.5 };
  }

  const first = Number(match[1]);
  const second = Number(match[2]);
  if (!Number.isFinite(first) || !Number.isFinite(second) || first <= 0 || second <= 0) {
    return { width: 2.25, height: 1.5 };
  }

  // Preserve the API size orientation exactly as configured (e.g. 1.5 x 2.25).
  return { width: first, height: second };
}
