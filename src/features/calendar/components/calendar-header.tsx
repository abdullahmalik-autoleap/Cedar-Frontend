"use client";

import { useTranslations } from "next-intl";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  PanelLeftClose,
  PanelLeft,
  Plus,
} from "lucide-react";

import { Button } from "@/shared/components/ui/button";

import type { CalendarView, Tech } from "@/features/calendar/types";
import { TechFilter } from "./tech-filter";

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  dateRangeLabel: string;
  techs: Tech[];
  selectedTechs: Set<string>;
  searchQuery: string;
  showRequestsPanel: boolean;
  pendingRequestCount: number;
  onViewChange: (view: CalendarView) => void;
  onNavigate: (direction: "prev" | "next") => void;
  onToday: () => void;
  onTechToggle: (techId: string) => void;
  onSearchChange: (query: string) => void;
  onToggleRequests: () => void;
  onCreateAppointment: () => void;
}

export function CalendarHeader({
  view,
  dateRangeLabel,
  techs,
  selectedTechs,
  searchQuery,
  showRequestsPanel,
  pendingRequestCount,
  onViewChange,
  onNavigate,
  onToday,
  onTechToggle,
  onSearchChange,
  onToggleRequests,
  onCreateAppointment,
}: CalendarHeaderProps) {
  const t = useTranslations("calendar");

  const views: { key: CalendarView; label: string }[] = [
    { key: "day", label: t("day") },
    { key: "week", label: t("week") },
    { key: "month", label: t("month") },
  ];

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleRequests}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
          title={t("appointmentRequests")}
        >
          {showRequestsPanel ? (
            <PanelLeftClose size={18} strokeWidth={1.5} />
          ) : (
            <PanelLeft size={18} strokeWidth={1.5} />
          )}
          {!showRequestsPanel && pendingRequestCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold bg-teal-600 text-white dark:bg-teal-500">
              {pendingRequestCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onNavigate("prev")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition-colors hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            <ChevronLeft size={18} strokeWidth={1.5} className="text-gray-600 dark:text-gray-300" />
          </button>
          <span className="text-sm font-semibold min-w-[180px] text-center">
            {dateRangeLabel}
          </span>
          <button
            onClick={() => onNavigate("next")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition-colors hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            <ChevronRight size={18} strokeWidth={1.5} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {views.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onViewChange(key)}
              className={`inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors ${
                view === key
                  ? "bg-teal-700 text-white dark:bg-teal-600"
                  : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={onToday}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          {t("today")}
        </button>

        <div className="relative flex-1 max-w-[200px]">
          <Search
            size={14}
            strokeWidth={1.5}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("searchCalendar")}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:focus:ring-teal-400"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <TechFilter
            techs={techs}
            selectedTechs={selectedTechs}
            onToggle={onTechToggle}
          />

          <Button
            type="button"
            variant="primary"
            size="sm"
            force3d
            onClick={onCreateAppointment}
            className="gap-1.5"
          >
            <Plus size={14} strokeWidth={1.5} />
            {t("newAppointment")}
          </Button>
        </div>
      </div>
    </div>
  );
}
