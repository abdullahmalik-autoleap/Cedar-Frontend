"use client"; // Client: used inside client service detail page

import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { TechJobLineItem } from "../../../types";

import { SectionCard } from "./service-detail-section-card";

// ── Types ────────────────────────────────────────────

interface ServiceDetailPartsProps {
  parts: TechJobLineItem[];
}

// ── Component ────────────────────────────────────────

export const ServiceDetailParts = ({ parts }: ServiceDetailPartsProps) => {
  const t = useTranslations("techJobDetail");

  return (
    <SectionCard headerLabel={t("partsHeader")}>
      <div className="p-4">
        <div className="flex flex-col gap-5">
          {parts.map((part, idx) => (
            <div key={`${part.itemId}-${idx}`} className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className={cn(textStyle.body, "truncate text-slate-900")}>
                  {part.title}
                </p>
                {part.description && (
                  <p className={cn(textStyle.captionMedium, "truncate text-slate-500")}>
                    {part.description}
                  </p>
                )}
              </div>
              <span className={cn(textStyle.body, "shrink-0 text-slate-900")}>
                {t("itemCount", { count: part.count })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
};

