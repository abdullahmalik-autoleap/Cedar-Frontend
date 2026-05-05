"use client"; // Client: used inside client service detail page

import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { TechJobLineItem } from "../../../types";

import { SectionCard } from "./service-detail-section-card";

// ── Types ────────────────────────────────────────────

interface ServiceDetailLaborProps {
  labor: TechJobLineItem[];
}

// ── Component ────────────────────────────────────────

export const ServiceDetailLabor = ({ labor }: ServiceDetailLaborProps) => {
  const t = useTranslations("techJobDetail");

  return (
    <SectionCard headerLabel={t("laborHeader")}>
      <div className="p-4">
        <div className="flex flex-col gap-5">
          {labor.map((item) => (
            <div key={item.itemId} className="flex items-center gap-3">
              <p className={cn(textStyle.body, "min-w-0 flex-1 truncate text-slate-900")}>
                {item.title}
              </p>
              <span className={cn(textStyle.body, "shrink-0 text-slate-900")}>
                {item.description || `${item.count}h`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
};
