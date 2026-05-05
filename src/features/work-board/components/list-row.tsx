"use client";

import { type ChangeEvent } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import type { WorkboardOrderCard } from "../types";
import { formatCurrency } from "@/shared/lib/format-currency";

import { AGING_DANGER_DAYS, AGING_WARN_DAYS } from "../lib/constants";

interface ListRowProps {
  card: WorkboardOrderCard;
  isSelected: boolean;
  onToggleSelected: (orderId: string, checked: boolean) => void;
}

function getAgingDays(workFlowDate: string): number {
  const workflowAt = new Date(workFlowDate);
  const now = new Date();
  return Math.max(0, Math.floor((now.getTime() - workflowAt.getTime()) / 86_400_000));
}

function getAgingClasses(days: number): string {
  if (days >= AGING_DANGER_DAYS) {
    return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
  }

  if (days >= AGING_WARN_DAYS) {
    return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
  }

  return "brand-neutral bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300";
}

export const ListRow = ({ card, isSelected, onToggleSelected }: ListRowProps) => {
  const t = useTranslations("workBoard");
  const locale = useLocale();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.orderId, data: { card } });

  const agingDays = getAgingDays(card.workFlowDate);
  const servicesDisplay = `${card.completedServices}/${card.totalServices}`;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  function handleCheckboxChange(event: ChangeEvent<HTMLInputElement>) {
    onToggleSelected(card.orderId, event.target.checked);
  }

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-b border-slate-100 transition-colors dark:border-[#243044] ${
        isSelected
          ? "bg-teal-50/70 dark:bg-teal-900/20"
          : "bg-white hover:bg-slate-50 dark:bg-[#111827] dark:hover:bg-[#1A2234]/60"
      }`}
    >
      <td className="w-12 px-2 py-2">
        <button
          type="button"
          className="cursor-grab touch-none rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-[#1A2234] dark:hover:text-slate-300"
          aria-label={t("listDragRow")}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </td>

      <td className="w-12 px-2 py-2">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={handleCheckboxChange}
          aria-label={t("listSelectRow", { code: card.code })}
          className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500 dark:border-[#243044] dark:bg-[#111827] dark:text-teal-500"
        />
      </td>

      <td className="px-2 py-2 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
        {card.code}
      </td>

      <td className="px-2 py-2 text-sm text-slate-800 dark:text-slate-200">
        {card.customer?.displayName || card.title}
      </td>

      <td className="px-2 py-2 text-sm text-slate-600 dark:text-slate-300">{card.vehicle?.name}</td>

      <td className="px-2 py-2">
        {card.priority?.color ? (
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: card.priority.color }}
            title={card.priority.name}
          />
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">-</span>
        )}
      </td>

      <td className="px-2 py-2 text-sm text-slate-700 dark:text-slate-300">{servicesDisplay}</td>

      <td className="px-2 py-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getAgingClasses(agingDays)}`}>
          {agingDays === 0 ? t("today") : t("daysAgo", { count: agingDays })}
        </span>
      </td>

      <td className="px-2 py-2 text-right font-mono text-sm text-slate-800 dark:text-slate-200">
        {formatCurrency(card.total, locale)}
      </td>
    </tr>
  );
};
