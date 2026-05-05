"use client";

import { useTranslations, useLocale } from "next-intl";
import {
  format,
  parseISO,
  differenceInMinutes,
  differenceInHours,
  differenceInDays,
} from "date-fns";
import {
  Check,
  X,
  Clock,
  Phone,
  Mail,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import type { AppointmentRequest } from "@/features/calendar/types";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

interface AppointmentRequestCardProps {
  request: AppointmentRequest;
  isExpanded: boolean;
  onToggleExpand: () => void;
  mode: "pending" | "declined";
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onRestore: (id: string) => void;
}

function TimeAgo({ dateString }: { dateString: string }) {
  const t = useTranslations("calendar");
  const date = parseISO(dateString);
  const now = new Date();
  const mins = differenceInMinutes(now, date);
  const hours = differenceInHours(now, date);
  const days = differenceInDays(now, date);

  let label: string;
  if (mins < 1) label = t("justNow");
  else if (mins < 60) label = t("minutesAgo", { count: mins });
  else if (hours < 24) label = t("hoursAgo", { count: hours });
  else label = t("daysAgo", { count: days });

  return (
    <span className="flex items-center gap-0.5 text-[9px] text-gray-400 dark:text-gray-500 shrink-0">
      <Clock className="w-2.5 h-2.5" />
      {label}
    </span>
  );
}

export function AppointmentRequestCard({
  request: req,
  isExpanded,
  onToggleExpand,
  mode,
  onAccept,
  onDecline,
  onRestore,
}: AppointmentRequestCardProps) {
  const t = useTranslations("calendar");
  const locale = useLocale();

  const isNew = differenceInMinutes(new Date(), parseISO(req.createdAt)) < 60;
  const isScheduled =
    req.status === "confirmed" || req.status === "scheduled";

  const vehicleLabel = req.vehicle
    ? [req.vehicle.year, req.vehicle.make, req.vehicle.model]
        .filter(Boolean)
        .join(" ") || req.vehicle.name
    : null;

  const categories = (req.serviceCategories || []).filter((c) => !c.isHidden);

  return (
    <div
      className={`mx-2 my-1.5 rounded-lg border transition-all ${
        isExpanded
          ? "border-gray-300 dark:border-gray-600 bg-slate-50 dark:bg-gray-800/60"
          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-slate-50 dark:hover:bg-gray-800/30"
      }`}
    >
      <button
        type="button"
        onClick={onToggleExpand}
        className="w-full text-left px-3 pt-2.5 pb-1"
      >
        {/* Row 1: Customer name + badges + chevron + time-ago */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {isNew && (
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
            )}
            {isScheduled && (
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            )}
            <span className="text-xs font-semibold truncate text-gray-900 dark:text-gray-100">
              {req.customer.firstName} {req.customer.lastName}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <TimeAgo dateString={req.createdAt} />
            <ChevronRight
              className={`w-3 h-3 text-gray-400 dark:text-gray-500 transition-transform ${
                isExpanded ? "rotate-90" : ""
              }`}
            />
          </div>
        </div>

        {/* Row 2: Vehicle + APR code */}
        <div className="flex items-center gap-1.5 mt-1">
          {vehicleLabel && (
            <span className="text-[10px] text-gray-600 dark:text-gray-300 truncate">
              {vehicleLabel}
            </span>
          )}
          <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500 shrink-0">
            {t("aprCode", { code: req.code })}
          </span>
        </div>

        {/* Row 3: Preferred arrival + drop-off */}
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-[10px] text-gray-500 dark:text-gray-400">
            {format(parseISO(req.startDateTime), "MMM d, h:mm a")}
          </span>
          {req.dropOffOption && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-medium">
              {req.dropOffOption === "dropOff"
                ? t("dropOff")
                : t("waitHere")}
            </span>
          )}
        </div>

        {/* Row 4: Service category pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {categories.map((cat) => (
              <span
                key={cat.name}
                className="text-[9px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 font-medium"
              >
                {getLocalizedText(cat.name ?? null, cat.nameFR ?? null, locale)}
              </span>
            ))}
          </div>
        )}
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="mx-3 mt-1 pt-2 border-t border-gray-200 dark:border-gray-700 space-y-2">
          {req.description && (
            <p className="text-[11px] text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {req.description}
            </p>
          )}

          {categories.some((c) => c.services?.length > 0) && (
            <div className="space-y-1.5">
              {categories.map((cat) =>
                cat.services?.length > 0 ? (
                  <div key={cat.name}>
                    <span className="text-[10px] font-semibold text-gray-700 dark:text-gray-200">
                      {getLocalizedText(cat.name ?? null, cat.nameFR ?? null, locale)}
                    </span>
                    <ul className="mt-0.5 space-y-0.5">
                      {cat.services.map((svc) => (
                        <li
                          key={svc.name}
                          className="text-[10px] text-gray-500 dark:text-gray-400 pl-2"
                        >
                          · {svc.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {req.customer.phone && (
              <a
                href={`tel:${req.customer.phone}`}
                className="flex items-center gap-1 text-[10px] text-teal-700 dark:text-teal-400 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <Phone className="w-3 h-3" />
                {req.customer.phone}
              </a>
            )}
            {req.customer.email && (
              <a
                href={`mailto:${req.customer.email}`}
                className="flex items-center gap-1 text-[10px] text-teal-700 dark:text-teal-400 hover:underline truncate"
                onClick={(e) => e.stopPropagation()}
              >
                <Mail className="w-3 h-3 shrink-0" />
                {req.customer.email}
              </a>
            )}
          </div>

          {(req.customer.communicationPreference || req.language) && (
            <div className="flex flex-wrap gap-1">
              {req.customer.communicationPreference && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 font-medium">
                  {req.customer.communicationPreference}
                </span>
              )}
              {req.language && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 font-medium">
                  {req.language.toUpperCase()}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action buttons — always visible */}
      <div className="flex items-center gap-1.5 px-3 pt-1.5 pb-2.5">
        {mode === "pending" ? (
          <>
            <button
              onClick={() => onAccept(req._id)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-teal-100 bg-teal-50 px-3 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400 dark:hover:bg-teal-900/50"
            >
              <Check className="w-3 h-3" />
              {t("accept")}
            </button>
            <button
              onClick={() => onDecline(req._id)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
            >
              <X className="w-3 h-3" />
              {t("decline")}
            </button>
          </>
        ) : (
          <button
            onClick={() => onRestore(req._id)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-100 bg-amber-50 px-3 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50"
          >
            <RotateCcw className="w-3 h-3" />
            {t("restore")}
          </button>
        )}
      </div>
    </div>
  );
}
