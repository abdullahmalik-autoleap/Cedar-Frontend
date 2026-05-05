"use client"; // Client: useFormContext

import { useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";

import { Input } from "@/shared/components/ui/input";

import type { DiscountCreateFormValues } from "@/features/catalog/lib/discount-create-schema";
import type { CatalogDiscountCodeMasterCategory } from "@/features/catalog/lib/catalog-api-types";

// ── Types ────────────────────────────────────────────
interface DiscountDetailsSectionProps {
  disabled: boolean;
  categories: CatalogDiscountCodeMasterCategory[];
}

function DiscountValueError({ code, t }: { code: string | undefined; t: (k: string) => string }) {
  switch (code) {
    case "required":
      return <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{t("discountCreateValueErrorRequired")}</p>;
    case "percentRange":
      return <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{t("discountCreateValueErrorPercentRange")}</p>;
    case "positive":
      return <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{t("discountCreateValueErrorPositive")}</p>;
    default:
      return <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">{t("discountCreateValueErrorRequired")}</p>;
  }
}

// ── Component ────────────────────────────────────────
export function DiscountDetailsSection({ disabled, categories }: DiscountDetailsSectionProps) {
  const t = useTranslations("catalog");
  const { register, watch, setValue, formState: { errors } } = useFormContext<DiscountCreateFormValues>();
  const discountType = watch("discountType");

  return (
    <>
      {/* Discount Details */}
      <section aria-labelledby="section-details-heading">
        <h3 id="section-details-heading" className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t("discountSectionDetails")}
        </h3>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">{t("discountCalculateInLabel")}</p>
            <div className="flex gap-6">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                <input
                  type="radio"
                  value="percentage"
                  checked={discountType === "percentage"}
                  onChange={() => setValue("discountType", "percentage", { shouldDirty: true })}
                  disabled={disabled}
                  className="accent-teal-600"
                />
                {t("discountTypeFilter_percentage")}
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                <input
                  type="radio"
                  value="value"
                  checked={discountType === "value"}
                  onChange={() => setValue("discountType", "value", { shouldDirty: true })}
                  disabled={disabled}
                  className="accent-teal-600"
                />
                {t("discountTypeRow_value")}
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="discount-create-value" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("discountCreateAmountLabel")}
            </label>
            <Input
              id="discount-create-value"
              type="number"
              step="any"
              {...register("discountValue", { valueAsNumber: true })}
              disabled={disabled}
              aria-invalid={Boolean(errors.discountValue)}
              className="max-w-[240px]"
            />
            {errors.discountValue ? (
              <DiscountValueError code={errors.discountValue.message} t={t} />
            ) : null}
          </div>

          {/* Item Classification */}
          {categories.length > 0 ? (
            <div>
              <label htmlFor="discount-create-category" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("discountStandardCategoryLabel")}
              </label>
              <select
                id="discount-create-category"
                {...register("standardCategoryId")}
                disabled={disabled}
                className="h-10 w-full max-w-xs rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs dark:border-navy-600 dark:bg-navy-500 dark:text-slate-100"
              >
                <option value="">{t("discountCategoryPlaceholder")}</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      </section>

      {/* Discount Validity */}
      <section aria-labelledby="section-validity-heading">
        <h3 id="section-validity-heading" className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t("discountSectionValidity")}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="discount-create-start-date" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("discountStartDateLabel")}
            </label>
            <Input
              id="discount-create-start-date"
              type="date"
              {...register("startDate")}
              disabled={disabled}
            />
          </div>
          <div>
            <label htmlFor="discount-create-end-date" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("discountEndDateLabel")}
            </label>
            <Input
              id="discount-create-end-date"
              type="date"
              {...register("endDate")}
              disabled={disabled}
            />
          </div>
        </div>
      </section>
    </>
  );
}
