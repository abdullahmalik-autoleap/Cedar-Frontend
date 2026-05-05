"use client"; // Client: uses tech identity hook for appointments

import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useTechIdentity } from "../../shared/hooks/use-tech-identity";

import { AppointmentList } from "./appointment-list";

export const TechAppointmentsScreen = () => {
  const t = useTranslations("techAppointments");
  const { techId, isLoading } = useTechIdentity();

  if (isLoading || !techId) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-slate-300 bg-white px-4 py-3">
        <h1 className={cn(textStyle.h3, "text-slate-900")}>{t("title")}</h1>
      </div>
      <AppointmentList techId={techId} />
    </div>
  );
};
