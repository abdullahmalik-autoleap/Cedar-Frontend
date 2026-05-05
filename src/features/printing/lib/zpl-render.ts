"use client";

import type { OilStickerTemplateVariant } from "@/features/printing/types";

export interface OilStickerZplValues {
  shopName: string;
  location: string;
  phone: string;
  labelTitle: string;
  date: string;
  mileage: string;
  qrCode: string;
}

export function resolveOilTemplateVariant(
  variants: OilStickerTemplateVariant[],
  headerType: string,
  prePrintedArea: string | undefined
) {
  if (!variants.length) return null;
  if (headerType !== "default" && prePrintedArea) {
    const named = variants.find((item) => item.name === prePrintedArea);
    if (named) return named;
  }
  return variants.find((item) => item.name.toLowerCase() === "default") ?? variants[0];
}

export function sanitizeZplValue(value: string): string {
  return value.replaceAll("^", "").replaceAll("~", "").replaceAll("{", "").replaceAll("}", "").replace(/\r?\n/g, " ");
}

export function renderOilStickerZpl(zplTemplate: string, values: OilStickerZplValues) {
  const map: Record<string, string> = {
    "{{shopName}}": sanitizeZplValue(values.shopName),
    "{{Location}}": sanitizeZplValue(values.location),
    "{{Phone}}": sanitizeZplValue(values.phone),
    "{{LabelTitle}}": sanitizeZplValue(values.labelTitle),
    "{{Date}}": sanitizeZplValue(values.date),
    "{{Mileage}}": sanitizeZplValue(values.mileage),
    "{{QRCode}}": sanitizeZplValue(values.qrCode),
  };

  let rendered = zplTemplate;
  Object.entries(map).forEach(([key, value]) => {
    rendered = rendered.replaceAll(key, value);
  });
  return rendered;
}
