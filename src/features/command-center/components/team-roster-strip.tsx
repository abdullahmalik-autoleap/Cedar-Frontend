"use client";

import Link from "next/link";
import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { commandCenterTechDragId } from "../lib/command-center-dnd-ids";
import { useTeamRoster } from "../hooks/use-team-roster";
import type { TeamRosterEntry } from "../types";

const STATUS_DOT: Record<"working" | "available" | "off", string> = {
  working: "bg-green-500",
  available: "bg-amber-400",
  off: "bg-slate-300",
};

const STATUS_BORDER: Record<"working" | "available" | "off", string> = {
  working: "border-green-200 dark:border-[rgba(74,222,128,0.3)]",
  available: "border-amber-200 dark:border-[rgba(251,191,36,0.3)]",
  off: "border-slate-200 dark:border-[#243044]",
};

interface TechChipProps {
  label: string;
  subtitle: string;
  initials: string;
  status: "working" | "available" | "off";
  href: string | null;
  tech: TeamRosterEntry | null;
  draggable: boolean;
}

const TechChip = ({ label, subtitle, initials, status, href, tech, draggable }: TechChipProps) => {
  const drag = useDraggable({
    id: tech && draggable ? commandCenterTechDragId(tech.techId) : `cc-tech-inert-${tech?.techId ?? "x"}`,
    disabled: !draggable || !tech,
    data: tech && draggable ? { type: "tech" as const, tech } : undefined,
  });

  const { attributes, listeners, setNodeRef, transform, isDragging } = drag;
  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  const body = (
    <>
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-[#243044] dark:text-slate-300">
        {initials}
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-white dark:border-[#111827]",
            STATUS_DOT[status]
          )}
        />
      </div>
      <div className="min-w-0">
        <p className={cn(textStyle.captionMedium, "truncate text-slate-900 dark:text-slate-100")}>{label}</p>
        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
    </>
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex min-w-[160px] items-center gap-2 rounded-lg border bg-white px-3 py-2 dark:bg-[#111827]",
        STATUS_BORDER[status],
        draggable && tech && "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-50"
      )}
      {...(draggable && tech ? { ...listeners, ...attributes } : {})}
    >
      {href ? (
        <Link href={href} className="flex min-w-0 flex-1 items-center gap-2">
          {body}
        </Link>
      ) : (
        body
      )}
    </div>
  );
};

export const TeamRosterStrip = () => {
  const t = useTranslations("commandCenter");
  const roster = useTeamRoster();
  const [showOffRoster, setShowOffRoster] = useState(false);

  if (roster.isLoading) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-[#243044] dark:bg-[#111827]">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-[#1A2234]" />
      </section>
    );
  }

  const total = roster.groups.working.length + roster.groups.available.length + roster.groups.off.length;
  if (total === 0) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-[#243044] dark:bg-[#111827]">
        <h2 className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{t("team.heading")}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{t("team.empty")}</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-[#243044] dark:bg-[#111827]">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t("team.heading")}</h2>
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-300">{total}</span>
      </div>
      <p className="mb-2 text-[11px] text-slate-500 dark:text-slate-400">{t("team.dragTechHint")}</p>

      <div className="max-h-[280px] space-y-3 overflow-y-auto pr-1">
        <div>
          <p className="mb-1 text-[11px] font-semibold text-green-700 dark:text-green-400">
            {t("team.working", { count: roster.groups.working.length })}
          </p>
          <div className="flex flex-wrap gap-2">
            {roster.groups.working.map((tech) => (
              <TechChip
                key={tech.techId}
                tech={tech}
                draggable
                href={tech.activeOrderId ? `/repair-orders/${tech.activeOrderId}` : null}
                initials={tech.initials}
                label={tech.fullName}
                status="working"
                subtitle={
                  tech.activeVehicleLabel && tech.activeServiceLabel
                    ? `${tech.activeVehicleLabel} - ${tech.activeServiceLabel}`
                    : t("team.workingFallback")
                }
              />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            {t("team.available", { count: roster.groups.available.length })}
          </p>
          <div className="flex flex-wrap gap-2">
            {roster.groups.available.map((tech) => (
              <TechChip
                key={tech.techId}
                tech={tech}
                draggable
                href={null}
                initials={tech.initials}
                label={tech.fullName}
                status="available"
                subtitle={t("team.availableLabel")}
              />
            ))}
          </div>
        </div>

        {roster.groups.off.length > 0 ? (
          <div>
            <button
              className="mb-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400"
              onClick={() => setShowOffRoster((prev) => !prev)}
              type="button"
            >
              {showOffRoster
                ? t("team.hideOff", { count: roster.groups.off.length })
                : t("team.showOff", { count: roster.groups.off.length })}
            </button>
            {showOffRoster ? (
              <div className="flex flex-wrap gap-2">
                {roster.groups.off.map((tech) => (
                  <TechChip
                    key={tech.techId}
                    tech={tech}
                    draggable
                    href={null}
                    initials={tech.initials}
                    label={tech.fullName}
                    status="off"
                    subtitle={t("team.offLabel")}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};
