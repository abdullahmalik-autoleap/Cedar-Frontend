"use client";

import { useMemo } from "react";
import { createPortal } from "react-dom";
import { format, parseISO } from "date-fns";
import { useTranslations } from "next-intl";
import type { Appointment } from "@/features/calendar/types";
import { HoverCopyValue } from "@/shared/components/ui/hover-copy-value";
import {
  normalizeStatus,
  STATUS_CONFIG,
  getCustomerName,
  getVehicleLabel,
} from "@/features/calendar/lib/timeline-utils";
import {
  calendarAppointmentCustomerNameClass,
  calendarAppointmentVehicleLineClass,
  calendarLicensePlatePillClass,
} from "@/features/calendar/lib/calendar-appointment-card-classes";

export interface MonthDayPopoverProps {
  anchorRect: DOMRect;
  date: Date;
  appointments: Appointment[];
  /** Visible calendar viewport (e.g. scroll parent) — fly-out grows up to this height. */
  viewportRect: DOMRect;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onAppointmentClick?: (appointment: Appointment, cardRect: DOMRect) => void;
  onAppointmentDoubleClick?: (appointment: Appointment, cardRect: DOMRect) => void;
}

function sortByStart(a: Appointment, b: Appointment): number {
  return parseISO(a.startDateTime).getTime() - parseISO(b.startDateTime).getTime();
}

const MARGIN = 8;
const PANEL_W = 288;
/** Approximate px per appointment row (card + gap) for fitting all items without clipping. */
const APPROX_CARD_BLOCK_PX = 82;
const HEADER_BLOCK_PX = 52;
const LIST_VERTICAL_PAD_PX = 16;

export function MonthDayPopover({
  anchorRect,
  date,
  appointments,
  viewportRect,
  onMouseEnter,
  onMouseLeave,
  onAppointmentClick,
  onAppointmentDoubleClick,
}: MonthDayPopoverProps) {
  const t = useTranslations("calendar");
  const sorted = useMemo(() => [...appointments].sort(sortByStart), [appointments]);

  const { popoverLeft, popoverTop, maxHeight } = useMemo(() => {
    const vTop = viewportRect.top + MARGIN;
    const vBottom = viewportRect.bottom - MARGIN;
    const vLeft = viewportRect.left + MARGIN;
    const vRight = viewportRect.right - MARGIN;

    let left = anchorRect.right + MARGIN;
    if (left + PANEL_W > vRight) {
      left = anchorRect.left - PANEL_W - MARGIN;
    }
    if (left < vLeft) {
      left = Math.max(vLeft, Math.min(anchorRect.left, vRight - PANEL_W));
    }

    const viewportSpan = vBottom - vTop;
    const count = sorted.length;
    const contentIdeal =
      HEADER_BLOCK_PX +
      LIST_VERTICAL_PAD_PX +
      count * APPROX_CARD_BLOCK_PX;
    const targetHeight = Math.min(Math.max(contentIdeal, 160), viewportSpan);

    // Anchor-aligned top, then grow upward into free space so long lists aren't clipped.
    let top = anchorRect.top;
    let maxH = vBottom - top;
    if (maxH < targetHeight && top > vTop) {
      top = Math.max(vTop, vBottom - targetHeight);
      maxH = vBottom - top;
    }
    // Still short (many appts / small viewport): use full calendar viewport height.
    if (maxH < targetHeight) {
      top = vTop;
      maxH = viewportSpan;
    }

    return { popoverLeft: left, popoverTop: top, maxHeight: maxH };
  }, [anchorRect, viewportRect, sorted.length]);

  const dateLabel = format(date, "EEEE, MMM d");

  return createPortal(
    <div
      role="dialog"
      aria-label={dateLabel}
      className="fixed z-[9998] w-72 flex flex-col rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-xl pointer-events-auto overflow-hidden"
      style={{ left: popoverLeft, top: popoverTop, maxHeight, width: PANEL_W }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="shrink-0 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2">
        <div className="text-[11px] font-semibold text-gray-900 dark:text-gray-100">{dateLabel}</div>
        <div className="text-[10px] text-gray-500 dark:text-gray-400">
          {t("appointments_count", { count: sorted.length })}
        </div>
      </div>
      <ul className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 space-y-1.5">
        {sorted.map((appt) => {
          const status = normalizeStatus(appt.status);
          const cfg = STATUS_CONFIG[status];
          const name = getCustomerName(appt);
          const vehicle = getVehicleLabel(appt.vehicle);
          const licensePlate = appt.vehicle?.licensePlateNo?.replace(/[[\]()]/g, "").trim();
          const start = format(parseISO(appt.startDateTime), "h:mm a");
          const end = format(parseISO(appt.endDateTime), "h:mm a");

          return (
            <li
              key={appt._id}
              className="rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-800/40 px-2 py-1.5 cursor-pointer hover:bg-slate-100/90 dark:hover:bg-gray-700/50 hover:border-teal-200/60 dark:hover:border-teal-700/40 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onAppointmentClick?.(appt, e.currentTarget.getBoundingClientRect());
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onAppointmentDoubleClick?.(appt, e.currentTarget.getBoundingClientRect());
              }}
            >
              <div className="flex items-start gap-2">
                <span className={`mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full ${cfg.stripe}`} />
                <div className="min-w-0 flex-1">
                  <div className={calendarAppointmentCustomerNameClass}>
                    {name || t("appointment")}
                  </div>
                  <div className="text-[10px] font-mono text-gray-500 dark:text-gray-400">
                    {start} – {end}
                  </div>
                  {(vehicle || licensePlate) ? (
                    <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                      {vehicle ? (
                        <span className={calendarAppointmentVehicleLineClass}>
                          {vehicle}
                        </span>
                      ) : null}
                      {licensePlate ? (
                        <span className={calendarLicensePlatePillClass}>
                          <HoverCopyValue
                            value={licensePlate}
                            buttonClassName="h-4 w-4"
                            valueClassName="max-w-[72px]"
                          />
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  <div className="mt-0.5">
                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-medium ${cfg.badge}`}>
                      {t(cfg.labelKey)}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>,
    document.body
  );
}
