"use client";

// ── Imports ──────────────────────────────────────────
import Link from "next/link";
import { CalendarDays, ClipboardList, Clock3, Search, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { ButtonLink } from "@/shared/components/ui/button-link";

import { isClockedIn, useClockStatus, useClockToggle } from "@/features/technician/clock";

// ── Types ────────────────────────────────────────────
interface QuickActionsBarProps {
  onSearchClick: () => void;
}

// ── Component ────────────────────────────────────────
export const QuickActionsBar = ({ onSearchClick }: QuickActionsBarProps) => {
  const t = useTranslations("commandCenter");
  const clockStatus = useClockStatus();
  const clockToggle = useClockToggle();
  const canWorkAsTech = clockStatus.data?.employee?.isWorkAsTechEnabled ?? false;
  const clockedIn = isClockedIn(clockStatus.data);

  const handleClockToggle = () => {
    const nextState = !clockedIn;
    clockToggle.mutate(nextState, {
      onSuccess: () => {
        toast.success(nextState ? t("actions.clockedInSuccess") : t("actions.clockedOutSuccess"));
      },
      onError: () => {
        toast.error(nextState ? t("actions.clockInFailed") : t("actions.clockOutFailed"));
      },
    });
  };
  const actionClass =
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 dark:bg-[#1A2234] dark:text-slate-300 dark:hover:bg-[#243044]";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={actionClass} onClick={onSearchClick} type="button">
        <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
        {t("actions.searchCustomer")}
      </button>
      <Link className={actionClass} href="/calendar">
        <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.5} />
        {t("actions.viewCalendar")}
      </Link>
      <Link className={actionClass} href="/work-board">
        <ClipboardList className="h-3.5 w-3.5" strokeWidth={1.5} />
        {t("actions.viewWorkboard")}
      </Link>
      <ButtonLink
        href="/repair-orders/new"
        variant="primary"
        size="sm"
        force3d
        className="text-xs"
      >
        <Wrench className="h-3.5 w-3.5" strokeWidth={1.5} />
        {t("actions.newRo")}
      </ButtonLink>

      {canWorkAsTech ? <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-[#243044]" /> : null}
      {canWorkAsTech ? (
        <Button
          loading={clockToggle.isPending}
          onClick={handleClockToggle}
          size="sm"
          variant={clockedIn ? "destructive" : "secondary"}
        >
          <Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} />
          {clockedIn ? t("actions.clockOut") : t("actions.clockIn")}
        </Button>
      ) : null}
    </div>
  );
};
