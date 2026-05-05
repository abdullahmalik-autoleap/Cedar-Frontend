"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";

import type { PartCreateFormValues } from "@/features/catalog/lib/part-create-schema";

interface PartCreateSupplierPickerProps {
  companyId: string | null;
  shopId: string | null;
  disabled: boolean;
}

export function PartCreateSupplierPicker({
  companyId,
  shopId,
  disabled,
}: PartCreateSupplierPickerProps) {
  const t = useTranslations("catalog");
  const form = useFormContext<PartCreateFormValues>();
  const ready = companyId != null && shopId != null;
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [selectedProductLineId, setSelectedProductLineId] = useState("");

  const brandsQuery = { data: undefined as { records?: Array<{ _id?: string; id?: string; name: string }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const productLinesQuery = { data: undefined as { records?: Array<{ _id?: string; id?: string; name: string }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const brands = useMemo(() => brandsQuery.data?.records ?? [], [brandsQuery.data?.records]);
  const productLines = useMemo(
    () => productLinesQuery.data?.records ?? [],
    [productLinesQuery.data?.records]
  );

  const brandName = form.watch("partSpecification.brand.name") ?? "";
  const supplierName = form.watch("supplier.name") ?? "";

  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {t("partCreateSupplierSection")}
      </h3>

      <div className="space-y-1">
        <label htmlFor="part-create-supplier-name" className="text-xs font-medium text-slate-700 dark:text-slate-200">
          {t("partCreateSupplierNameLabel")}
        </label>
        <input
          id="part-create-supplier-name"
          type="text"
          value={supplierName}
          disabled={disabled}
          onChange={(event) =>
            form.setValue(
              "supplier",
              {
                ...(form.getValues("supplier") ?? {}),
                name: event.target.value,
              },
              { shouldDirty: true }
            )
          }
          placeholder={t("partCreateSupplierNamePlaceholder")}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="part-create-brand-id" className="text-xs font-medium text-slate-700 dark:text-slate-200">
          {t("partCreateBrandLabel")}
        </label>
        <select
          id="part-create-brand-id"
          disabled={disabled || !ready || brandsQuery.isFetching}
          value={selectedBrandId}
          onChange={(event) => {
            const id = event.target.value;
            setSelectedBrandId(id);
            setSelectedProductLineId("");
            const selectedBrand = brands.find((entry) => (entry.id ?? entry._id) === id);
            form.setValue(
              "partSpecification",
              {
                ...(form.getValues("partSpecification") ?? {}),
                brand: selectedBrand
                  ? { id: selectedBrand.id ?? selectedBrand._id, name: selectedBrand.name }
                  : undefined,
                productLine: undefined,
              },
              { shouldDirty: true }
            );
          }}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
        >
          <option value="">{t("partCreateBrandPlaceholder")}</option>
          {brands.map((brand) => (
            <option key={brand.id ?? brand._id} value={brand.id ?? brand._id}>
              {brand.name}
            </option>
          ))}
        </select>
        {!selectedBrandId && brandName ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{brandName}</p>
        ) : null}
      </div>

      <div className="space-y-1">
        <label
          htmlFor="part-create-product-line-id"
          className="text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          {t("partCreateProductLineLabel")}
        </label>
        <select
          id="part-create-product-line-id"
          disabled={disabled || !selectedBrandId || productLinesQuery.isFetching}
          value={selectedProductLineId}
          onChange={(event) => {
            const id = event.target.value;
            setSelectedProductLineId(id);
            const selectedLine = productLines.find((entry) => (entry.id ?? entry._id) === id);
            form.setValue(
              "partSpecification",
              {
                ...(form.getValues("partSpecification") ?? {}),
                brand: form.getValues("partSpecification")?.brand,
                productLine: selectedLine
                  ? { id: selectedLine.id ?? selectedLine._id, name: selectedLine.name }
                  : undefined,
              },
              { shouldDirty: true }
            );
          }}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
        >
          <option value="">{t("partCreateProductLinePlaceholder")}</option>
          {productLines.map((line) => (
            <option key={line.id ?? line._id} value={line.id ?? line._id}>
              {line.name}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

