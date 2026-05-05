"use client";

import { useTranslations } from "next-intl";

import type { CustomerOnRecordTag } from "../types";

function normalizeHex(color: string | undefined): string {
  if (!color || typeof color !== "string") return "#64748b";
  const trimmed = color.replace(/^#+/, "").slice(0, 6);
  if (/^[0-9a-fA-F]{3}$/.test(trimmed) || /^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed}`;
  }
  return "#64748b";
}

function contrastText(backgroundHex: string): string {
  const hex = backgroundHex.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.55 ? "#111827" : "#f9fafb";
}

interface CustomerTagBadgeProps {
  tag: CustomerOnRecordTag;
}

export function CustomerTagBadge({ tag }: CustomerTagBadgeProps) {
  const t = useTranslations("customers");
  const raw =
    (typeof tag.color === "string" && tag.color) ||
    (typeof tag.colorhex === "string" && tag.colorhex) ||
    undefined;
  const bg = normalizeHex(raw);
  const fg = contrastText(bg);
  const label =
    (typeof tag.name === "string" && tag.name) ||
    (typeof tag._id === "string" && tag._id.slice(-6)) ||
    t("tagFallback");

  return (
    <span
      className="inline-flex max-w-[140px] items-center truncate rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: bg, color: fg }}
      title={label}
    >
      {label}
    </span>
  );
}
