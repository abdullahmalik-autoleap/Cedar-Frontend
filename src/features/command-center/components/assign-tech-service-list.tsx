"use client";

import { useTranslations } from "next-intl";

import { Typography } from "@/shared/components/ui/typography";
import { cn } from "@/shared/lib/cn";

import type { WorkboardOrderCard } from "../types";

function isServiceUnauthorized(service: { authorized?: boolean }): boolean {
  return service.authorized !== true;
}

interface AssignTechServiceListProps {
  services: NonNullable<WorkboardOrderCard["services"]>;
  selectedIds: Set<string>;
  authorizeIds: Set<string>;
  onToggleSelected: (id: string) => void;
  onToggleAuthorize: (id: string) => void;
  willAuthorizeCount: number;
}

export const AssignTechServiceList = ({
  services,
  selectedIds,
  authorizeIds,
  onToggleSelected,
  onToggleAuthorize,
  willAuthorizeCount,
}: AssignTechServiceListProps) => {
  const t = useTranslations("commandCenter.team");

  if (services.length === 0) {
    return (
      <Typography variant="body" color="muted">
        {t("assignNoServices")}
      </Typography>
    );
  }

  return (
    <>
      <ul className="space-y-2">
        {services.map((service) => {
          const checked = selectedIds.has(service._id);
          const canAuth = isServiceUnauthorized(service);
          const authChecked = authorizeIds.has(service._id);
          const assignInputId = `assign-svc-${service._id}`;
          const authInputId = `assign-auth-${service._id}`;
          return (
            <li
              key={service._id}
              className={cn(
                "rounded-lg border border-slate-100 p-3 dark:border-[#243044]",
                checked && "border-teal-200 bg-teal-50/40 dark:border-[rgba(153,246,228,0.35)] dark:bg-[rgba(14,113,105,0.12)]"
              )}
            >
              <div className="flex items-start gap-3">
                <input
                  id={assignInputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleSelected(service._id)}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-[#243044] dark:bg-[#2D3B52]"
                />
                <div className="min-w-0 flex-1">
                  <label htmlFor={assignInputId} className="cursor-pointer text-sm font-medium text-slate-900 dark:text-slate-100">
                    {service.title || "—"}
                  </label>
                  {canAuth ? (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        id={authInputId}
                        type="checkbox"
                        checked={authChecked}
                        disabled={!checked}
                        onChange={() => onToggleAuthorize(service._id)}
                        className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 disabled:opacity-50 dark:border-[#243044] dark:bg-[#2D3B52]"
                      />
                      <label htmlFor={authInputId} className="cursor-pointer text-xs text-slate-600 dark:text-slate-400">
                        {t("assignTechAuthorize")}
                      </label>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{t("assignAlreadyAuthorized")}</p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {willAuthorizeCount > 0 ? (
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">{t("assignWillAuthorizeNote", { count: willAuthorizeCount })}</p>
      ) : null}
    </>
  );
};
