"use client";

import { Check, Pencil, Star } from "lucide-react";
import { useTranslations } from "next-intl";

import type { WorkboardEnhancedTag } from "../types";

import { WorkboardTagSvg } from "./workboard-tag-svg";

interface WorkboardTagPickerRowProps {
  tag: WorkboardEnhancedTag;
  onSelect: (tag: WorkboardEnhancedTag) => void;
  onToggleFavorite: (tag: WorkboardEnhancedTag) => void;
  onEdit: (tag: WorkboardEnhancedTag) => void;
  isSelected?: boolean;
  isBusy?: boolean;
}

export function WorkboardTagPickerRow({
  tag,
  onSelect,
  onToggleFavorite,
  onEdit,
  isSelected = false,
  isBusy = false,
}: WorkboardTagPickerRowProps) {
  const t = useTranslations("workBoard");

  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
        isSelected
          ? "border-teal-300 bg-teal-50 dark:border-teal-600/70 dark:bg-teal-900/20"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
      }`}
    >
      <button
        type="button"
        disabled={isBusy}
        onClick={() => onSelect(tag)}
        className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:opacity-50"
      >
        {isSelected ? (
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white dark:bg-teal-500">
            <Check className="h-3 w-3" strokeWidth={1.5} />
          </span>
        ) : null}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center [&_svg]:max-h-7 [&_svg]:max-w-7">
          <WorkboardTagSvg svgHtml={tag.icon} label={tag.name} />
        </span>
        <span className="truncate text-xs font-medium text-gray-800 dark:text-gray-200">{tag.name}</span>
      </button>
      <button
        type="button"
        disabled={isBusy}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(tag);
        }}
        className="shrink-0 rounded p-1 text-amber-500 hover:bg-amber-50 disabled:opacity-50 dark:hover:bg-amber-950/40"
        aria-label={tag.isFavorite ? t("tagRemoveFavorite") : t("tagAddFavorite")}
        aria-pressed={!!tag.isFavorite}
      >
        <Star
          className="h-4 w-4"
          strokeWidth={1.5}
          fill={tag.isFavorite ? "currentColor" : "none"}
        />
      </button>
      <button
        type="button"
        disabled={isBusy}
        onClick={(e) => {
          e.stopPropagation();
          onEdit(tag);
        }}
        className="shrink-0 rounded p-1 text-gray-400 hover:bg-slate-100 hover:text-gray-600 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-gray-300"
        aria-label={t("tagEdit")}
      >
        <Pencil className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
