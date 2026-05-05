"use client"; // Client: useFormContext

import { useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Zap } from "lucide-react";

import type { DiscountCreateFormValues } from "@/features/catalog/lib/discount-create-schema";

// ── Types ────────────────────────────────────────────
interface DiscountTypeSectionProps {
  disabled: boolean;
}

// ── Component ────────────────────────────────────────
export function DiscountTypeSection({ disabled }: DiscountTypeSectionProps) {
  const t = useTranslations("catalog");
  const { watch, setValue } = useFormContext<DiscountCreateFormValues>();
  const discountOn = watch("discountOn");

  return (
    <section aria-labelledby="section-type-heading">
      <h3 id="section-type-heading" className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
        {t("discountSectionType")}
      </h3>

      <div className="mb-4 flex overflow-hidden rounded-lg border border-slate-200 dark:border-navy-600">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setValue("discountOn", "order", { shouldDirty: true })}
          className={[
            "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
            discountOn === "order"
              ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
              : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-navy-800 dark:text-slate-400 dark:hover:bg-navy-700",
          ].join(" ")}
          aria-pressed={discountOn === "order"}
        >
          {t("discountTypeOrderLabel")}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setValue("discountOn", "service", { shouldDirty: true })}
          className={[
            "flex-1 border-l border-slate-200 px-4 py-2.5 text-sm font-medium transition-colors dark:border-navy-600",
            discountOn === "service"
              ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
              : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-navy-800 dark:text-slate-400 dark:hover:bg-navy-700",
          ].join(" ")}
          aria-pressed={discountOn === "service"}
        >
          {t("discountTypeServiceLabel")}
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-navy-600 dark:bg-navy-800/50">
        <Zap size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal-600 dark:text-teal-400" />
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {discountOn === "order" ? t("discountTypeOrderLabel") : t("discountTypeServiceLabel")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {discountOn === "order" ? t("discountTypeOrderHint") : t("discountTypeServiceHint")}
          </p>
        </div>
      </div>
    </section>
  );
}
