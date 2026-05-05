"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Archive as ArchiveIcon, GripVertical, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";

import { getConcernTypeLabelKey } from "@/shared/lib/concern-types";

import type { Concern } from "@/features/concerns/types";

export const concernsTableThMuted =
  "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

interface RowProps {
  concern: Concern;
  activeLocale: string;
  onEdit: (concern: Concern) => void;
  onArchive: (concern: Concern) => void;
}

interface SortableRowProps extends RowProps {
  disabled?: boolean;
}

export const ConcernSortableRow = ({
  concern,
  activeLocale,
  onEdit,
  onArchive,
  disabled = false,
}: SortableRowProps) => {
  const t = useTranslations("catalog");
  const isFrench = activeLocale.startsWith("fr");
  const localizedName = isFrench ? concern.nameFR || concern.name : concern.name;
  const secondaryName = isFrench ? concern.name : concern.nameFR;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: concern.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : 1,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-gray-800/40"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("[data-row-drag-handle]")) {
          return;
        }
        onEdit(concern);
      }}
    >
      <td className="w-10 px-1 py-2 align-middle">
        <button
          type="button"
          data-row-drag-handle
          disabled={disabled}
          aria-label={t("concernsDragSortRow")}
          title={t("concernsDragSortRow")}
          className="cursor-grab touch-none rounded-full p-1.5 text-gray-400 hover:bg-slate-100 hover:text-gray-600 disabled:cursor-not-allowed dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        </button>
      </td>
      <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
        <div className="flex flex-col">
          <span>{localizedName}</span>
          {secondaryName ? (
            <span className="text-xs text-gray-500 dark:text-gray-400">{secondaryName}</span>
          ) : null}
        </div>
      </td>
      <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-gray-800 dark:text-gray-300">
          {concern.scope === "company" ? t("concernsScopeCompany") : t("concernsScopeShop")}
        </span>
      </td>
      <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
        <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-950/30 dark:text-teal-300">
          {t(getConcernTypeLabelKey(concern.concernType))}
        </span>
      </td>
      <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
        {concern.linkedItems.length}
      </td>
      <td className="px-2 py-2 text-right">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            aria-label={t("concernsEdit")}
            title={t("concernsEdit")}
            onClick={(event) => {
              event.stopPropagation();
              onEdit(concern);
            }}
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-slate-100 hover:text-teal-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-teal-400"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={t("concernsArchive")}
            title={t("concernsArchive")}
            onClick={(event) => {
              event.stopPropagation();
              onArchive(concern);
            }}
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-gray-400 dark:hover:bg-red-950/30 dark:hover:text-red-400"
          >
            <ArchiveIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </td>
    </tr>
  );
};

export const ConcernStaticRow = ({ concern, activeLocale, onEdit, onArchive }: RowProps) => {
  const t = useTranslations("catalog");
  const isFrench = activeLocale.startsWith("fr");
  const localizedName = isFrench ? concern.nameFR || concern.name : concern.name;
  const secondaryName = isFrench ? concern.name : concern.nameFR;

  return (
    <tr
      className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-gray-800/40"
      onClick={() => onEdit(concern)}
    >
      <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
        <div className="flex flex-col">
          <span>{localizedName}</span>
          {secondaryName ? (
            <span className="text-xs text-gray-500 dark:text-gray-400">{secondaryName}</span>
          ) : null}
        </div>
      </td>
      <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-gray-800 dark:text-gray-300">
          {concern.scope === "company" ? t("concernsScopeCompany") : t("concernsScopeShop")}
        </span>
      </td>
      <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
        <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-950/30 dark:text-teal-300">
          {t(getConcernTypeLabelKey(concern.concernType))}
        </span>
      </td>
      <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
        {concern.linkedItems.length}
      </td>
      <td className="px-2 py-2 text-right">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            aria-label={t("concernsEdit")}
            title={t("concernsEdit")}
            onClick={(event) => {
              event.stopPropagation();
              onEdit(concern);
            }}
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-slate-100 hover:text-teal-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-teal-400"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={t("concernsArchive")}
            title={t("concernsArchive")}
            onClick={(event) => {
              event.stopPropagation();
              onArchive(concern);
            }}
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-gray-400 dark:hover:bg-red-950/30 dark:hover:text-red-400"
          >
            <ArchiveIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </td>
    </tr>
  );
};
