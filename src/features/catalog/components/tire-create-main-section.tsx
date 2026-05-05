"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";
import { useFormContext, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Input } from "@/shared/components/ui/input";
import { CatalogTranslatableFields } from "./catalog-translatable-fields";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useDropdownDismiss } from "@/shared/hooks/use-dropdown-dismiss";

import { mapTireConnectToFormValues } from "@/features/catalog/lib/map-tireconnect-to-form";
import type { TireCreateFormValues } from "@/features/catalog/lib/tire-create-schema";
import type { CatalogLaborInitPricing } from "@/features/catalog/lib/catalog-api-types";

interface TireCreateMainSectionProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  pricings: CatalogLaborInitPricing[];
  onSectionRef?: (id: "identity" | "size" | "pricing", el: HTMLDivElement | null) => void;
}

function toMoney(value: number): string {
  if (!Number.isFinite(value)) return "$0.00";
  return new Intl.NumberFormat(defaultLocale, { style: "currency", currency: getCurrencyCode(defaultLocale) }).format(value);
}

function composeSize(values: TireCreateFormValues): string {
  if (values.sizeMode === "raw") {
    return values.rawSize?.trim() ?? "";
  }
  const width = values.tireWidth?.trim() ?? "";
  const profile = values.tireProfile?.trim() ?? "";
  const diameter = values.tireDiameter?.trim() ?? "";
  if (!width || !profile || !diameter) return "";
  return `${width}/${profile}R${diameter}`;
}

export const TireCreateMainSection = ({
  disabled,
  companyId,
  shopId,
  pricings,
  onSectionRef,
}: TireCreateMainSectionProps) => {
  const t = useTranslations("catalog");
  const form = useFormContext<TireCreateFormValues>();
  const ready = companyId != null && shopId != null;
  const [brandSearch, setBrandSearch] = useState("");
  const [brandDropdownOpen, setBrandDropdownOpen] = useState(false);
  const brandContainerRef = useRef<HTMLDivElement>(null);
  const debouncedBrandSearch = useDebouncedValue(brandSearch, 250).trim();
  const [feeSearch, setFeeSearch] = useState("");
  const [feeDropdownOpen, setFeeDropdownOpen] = useState(false);
  const feeContainerRef = useRef<HTMLDivElement>(null);
  const debouncedFeeSearch = useDebouncedValue(feeSearch, 250).trim();

  const [
    brand,
    model,
    code,
    cost,
    price,
    hasFet,
    fetValue,
    sizeMode,
    tireWidth,
    tireProfile,
    tireDiameter,
    rawSize,
  ] = useWatch({
    control: form.control,
    name: [
      "brand",
      "model",
      "code",
      "cost",
      "price",
      "hasFet",
      "fetValue",
      "sizeMode",
      "tireWidth",
      "tireProfile",
      "tireDiameter",
      "rawSize",
    ],
  });

  const brandsQuery = { data: undefined as { records?: Array<{ _id: string; id?: string; name?: string; categoryName?: string }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const brands = useMemo(() => brandsQuery.data?.records ?? [], [brandsQuery.data?.records]);
  const magicFillMutation = useMutation({
    mutationFn: async (_partNumber: string) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return undefined as ReturnType<typeof mapTireConnectToFormValues> | undefined;
    },
    onSuccess: (lookupItem) => {
      if (!lookupItem) {
        toast.info(t("tireCreateMagicFillEmpty"));
        return;
      }
      toast.success(t("tireCreateMagicFillSuccess"));
    },
    onError: (error) => {
      const message = error instanceof Error && error.message ? error.message : t("tireCreateMagicFillError");
      toast.error(message);
    },
  });

  const feesQuery = { data: undefined as { records?: Array<{ _id: string; title?: string | null; price?: number }> } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const feeRecords = useMemo(() => feesQuery.data?.records ?? [], [feesQuery.data?.records]);
  const associatedFees = useWatch({ control: form.control, name: "associatedFees" }) ?? [];

  function handleAddFee(fee: { _id: string; title?: string | null; price?: number }) {
    const current = form.getValues("associatedFees") ?? [];
    if (current.some((entry) => entry.itemId === fee._id)) {
      setFeeSearch("");
      setFeeDropdownOpen(false);
      return;
    }
    form.setValue(
      "associatedFees",
      [...current, { itemId: fee._id, title: fee.title ?? undefined, price: fee.price }],
      { shouldDirty: true }
    );
    setFeeSearch("");
    setFeeDropdownOpen(false);
  }

  function handleRemoveFee(itemId: string) {
    const current = form.getValues("associatedFees") ?? [];
    form.setValue(
      "associatedFees",
      current.filter((entry) => entry.itemId !== itemId),
      { shouldDirty: true }
    );
  }

  const composedSize = composeSize({
    ...form.getValues(),
    sizeMode,
    tireWidth,
    tireProfile,
    tireDiameter,
    rawSize,
  });
  const titlePreview = [composedSize, model?.trim()].filter(Boolean).join(" ").trim();

  const profit = (price || 0) - (cost || 0);
  const margin = (price || 0) > 0 ? (profit / (price || 0)) * 100 : 0;
  const marginToneClass =
    margin < 0
      ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-200"
      : margin < 20
        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200";

  useDropdownDismiss(brandDropdownOpen, brandContainerRef, () => setBrandDropdownOpen(false));
  useDropdownDismiss(feeDropdownOpen, feeContainerRef, () => setFeeDropdownOpen(false));

  function handleBrandSelect(entry: (typeof brands)[number]) {
    form.setValue(
      "brand",
      {
        id: entry.id ?? entry._id,
        name: entry.name ?? entry.categoryName ?? "",
      },
      { shouldDirty: true, shouldValidate: true }
    );
    setBrandSearch("");
    setBrandDropdownOpen(false);
  }

  function handleBrandClear() {
    form.setValue("brand", { id: undefined, name: "" }, { shouldDirty: true, shouldValidate: true });
    setBrandSearch("");
  }

  function handleMagicFill() {
    if (!ready || magicFillMutation.isPending) return;
    const partNumber = code?.trim() ?? "";
    if (!partNumber) {
      toast.info(t("tireCreateMagicFillEmpty"));
      return;
    }
    magicFillMutation.mutate(partNumber);
  }

  useEffect(() => {
    const nextMarkup = (cost || 0) > 0 ? (((price || 0) - (cost || 0)) / (cost || 0)) * 100 : 0;
    form.setValue("markUp", Number.isFinite(nextMarkup) ? nextMarkup : 0, { shouldDirty: true });
  }, [cost, form, price]);

  return (
    <section>
      <div
        ref={(el) => onSectionRef?.("identity", el)}
        className="space-y-3 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("tireCreateIdentitySection")}
        </h3>

        <div className="grid gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="space-y-1">
            <label htmlFor="tire-create-brand" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateBrandLabel")}
            </label>
            <div ref={brandContainerRef} className="relative">
              {brand?.name ? (
                <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-950">
                  <span className="flex-1 truncate px-3 text-sm text-slate-900 dark:text-slate-100">
                    {brand.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleBrandClear}
                    disabled={disabled}
                    className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
                    aria-label={t("tireCreateBrandClear")}
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <input
                    id="tire-create-brand"
                    type="text"
                    autoComplete="off"
                    value={brandSearch}
                    onChange={(e) => {
                      setBrandSearch(e.target.value);
                      setBrandDropdownOpen(true);
                    }}
                    onFocus={() => setBrandDropdownOpen(true)}
                    disabled={disabled || !ready}
                    placeholder={t("tireCreateBrandSearchPlaceholder")}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-900 shadow-sm outline-none ring-teal-700/20 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
                  />
                  <ChevronDown
                    className={`pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform dark:text-slate-500 ${brandDropdownOpen ? "rotate-180" : ""}`}
                    strokeWidth={1.5}
                  />
                </div>
              )}

              {brandDropdownOpen && !brand?.name ? (
                <ul className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-navy-600 dark:bg-navy-900">
                  {brandsQuery.isFetching && brands.length === 0 ? (
                    <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                      {t("tireCreateBrandLoading")}
                    </li>
                  ) : brands.length === 0 ? (
                    <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                      {t("tireCreateBrandEmpty")}
                    </li>
                  ) : (
                    brands.map((entry) => {
                      const entryId = entry.id ?? entry._id;
                      const entryName = entry.name ?? entry.categoryName ?? "";
                      return (
                        <li key={entryId}>
                          <button
                            type="button"
                            onClick={() => handleBrandSelect(entry)}
                            className="flex w-full items-center px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-teal-50 hover:text-teal-800 dark:text-slate-200 dark:hover:bg-teal-900/30 dark:hover:text-teal-200"
                          >
                            {entryName}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              ) : null}
            </div>
            {form.formState.errors.brand?.name ? (
              <p className="text-xs text-red-600 dark:text-red-400">{t("tireCreateBrandError")}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label htmlFor="tire-create-model" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateModelLabel")}
            </label>
            <Input id="tire-create-model" disabled={disabled} {...form.register("model")} />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="tire-create-code" className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateCodeLabel")}
          </label>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <Input id="tire-create-code" disabled={disabled || magicFillMutation.isPending} {...form.register("code")} />
            <button
              type="button"
              onClick={handleMagicFill}
              disabled={disabled || magicFillMutation.isPending || !code?.trim()}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-700"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
              {magicFillMutation.isPending ? t("tireCreateMagicFillLoading") : t("tireCreateMagicFillButton")}
            </button>
          </div>
        </div>

        <CatalogTranslatableFields<TireCreateFormValues>
          sourceName="model"
          frName="titleFR"
          esName="titleES"
          sourceLabel={t("tireCreateTitlePreviewLabel")}
          frLabel={t("tireCreateTitleFrLabel")}
          esLabel={t("tireCreateTitleEsLabel")}
          sourceId="tire-create-title-preview"
          frId="tire-create-title-fr"
          esId="tire-create-title-es"
          sourceReadOnlyValue={titlePreview}
          disabled={disabled}
          copyLabel={t("tireCreateCopyFrench")}
          translateLabel={t("translateWithAi")}
          retranslateLabel={t("retranslateWithAi")}
          sourceChangedLabel={t("translationSourceChanged")}
          translationErrorLabel={t("translationFailedInline")}
        />
      </div>

      <div
        ref={(el) => onSectionRef?.("size", el)}
        className="space-y-3 border-b border-slate-100 px-6 py-5 dark:border-navy-700"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("tireCreateSizeSection")}
        </h3>

        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-300">{t("tireCreateSizeModeLabel")}</p>
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              form.setValue("sizeMode", sizeMode === "structured" ? "raw" : "structured", {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            className="text-xs font-medium text-teal-700 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:text-teal-400 dark:hover:text-teal-300"
          >
            {sizeMode === "structured" ? t("tireCreateSizeModeRaw") : t("tireCreateSizeModeStructured")}
          </button>
        </div>

        {sizeMode === "structured" ? (
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
                {t("tireCreateWidthLabel")}
              </label>
              <Input disabled={disabled} {...form.register("tireWidth")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
                {t("tireCreateProfileLabel")}
              </label>
              <Input disabled={disabled} {...form.register("tireProfile")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
                {t("tireCreateDiameterLabel")}
              </label>
              <Input disabled={disabled} {...form.register("tireDiameter")} />
            </div>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateRawSizeLabel")}
            </label>
            <Input disabled={disabled} placeholder="35x12.50R17" {...form.register("rawSize")} />
          </div>
        )}

        <p className="text-xs text-slate-600 dark:text-slate-300">
          {t("tireCreateComposedSizePreview", { size: composedSize || "-" })} • {t("tireCreateTitlePreview", {
            title: titlePreview || "-",
          })}
        </p>
      </div>

      <div
        ref={(el) => onSectionRef?.("pricing", el)}
        className="space-y-3 px-6 py-5"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t("tireCreatePricingSection")}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateCostLabel")}
            </label>
            <Input id="tire-create-cost" type="number" step="0.01" disabled={disabled} {...form.register("cost", { valueAsNumber: true })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreatePriceLabel")}
            </label>
            <Input id="tire-create-price" type="number" step="0.01" disabled={disabled} {...form.register("price", { valueAsNumber: true })} />
          </div>
        </div>

        <div className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${marginToneClass}`}>
          <p className="font-medium">{t("tireCreateMarginLabel", { margin: margin.toFixed(1) })}</p>
          <p className="font-mono">{t("tireCreateProfitLabel", { amount: toMoney(profit) })}</p>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-200">{t("tireCreateMatrixSection")}</label>
          <select
            disabled={disabled}
            value={form.watch("pricing")?.pricingId ?? ""}
            onChange={(event) => {
              const selected = pricings.find((entry) => entry._id === event.target.value);
              form.setValue(
                "pricing",
                selected ? { pricingId: selected._id, name: selected.name } : undefined,
                { shouldDirty: true }
              );
            }}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
          >
            <option value="">{t("tireCreateMatrixPlaceholder")}</option>
            {pricings.map((entry) => (
              <option key={entry._id} value={entry._id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label
              htmlFor="tire-create-default-quantity"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {t("tireCreateDefaultQuantityLabel")}
              <span className="ml-0.5 text-red-600 dark:text-red-400">*</span>
            </label>
            <Input
              id="tire-create-default-quantity"
              type="number"
              min={0}
              step="1"
              disabled={disabled}
              {...form.register("defaultQuantity", { valueAsNumber: true })}
            />
            {form.formState.errors.defaultQuantity ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {t("tireCreateDefaultQuantityError")}
              </p>
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {t("tireCreateFetValueLabel")}
            </label>
            <Input
              id="tire-create-fet-value"
              type="number"
              step="any"
              min={0}
              disabled={disabled || !hasFet}
              {...form.register("fetValue", { valueAsNumber: true })}
            />
            <label className="mt-1 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input type="checkbox" disabled={disabled} {...form.register("hasFet")} />
              {t("tireCreateHasFetLabel")}
              {hasFet ? (
                <span className="ml-auto font-mono text-slate-500 dark:text-slate-400">
                  {toMoney(fetValue || 0)}
                </span>
              ) : null}
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {t("tireCreateAssociatedFeeLabel")}
          </label>
          <div ref={feeContainerRef} className="relative">
            <input
              type="text"
              autoComplete="off"
              value={feeSearch}
              onChange={(e) => {
                setFeeSearch(e.target.value);
                setFeeDropdownOpen(true);
              }}
              onFocus={() => setFeeDropdownOpen(true)}
              disabled={disabled || !ready}
              placeholder={t("tireCreateAssociatedFeePlaceholder")}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-900 shadow-sm outline-none ring-teal-700/20 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
            />
            <ChevronDown
              className={`pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform dark:text-slate-500 ${feeDropdownOpen ? "rotate-180" : ""}`}
              strokeWidth={1.5}
            />

            {feeDropdownOpen ? (
              <ul className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-navy-600 dark:bg-navy-900">
                {feesQuery.isFetching && feeRecords.length === 0 ? (
                  <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                    {t("tireCreateAssociatedFeeLoading")}
                  </li>
                ) : feeRecords.length === 0 ? (
                  <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                    {t("tireCreateAssociatedFeeEmpty")}
                  </li>
                ) : (
                  feeRecords.map((fee) => {
                    const alreadySelected = associatedFees.some((entry) => entry.itemId === fee._id);
                    return (
                      <li key={fee._id}>
                        <button
                          type="button"
                          onClick={() =>
                            handleAddFee({ _id: fee._id, title: fee.title, price: fee.price })
                          }
                          disabled={alreadySelected}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-teal-50 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-200 dark:hover:bg-teal-900/30 dark:hover:text-teal-200"
                        >
                          <span className="truncate">{fee.title ?? fee._id}</span>
                          <span className="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {toMoney(fee.price ?? 0)}
                          </span>
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            ) : null}
          </div>

          {associatedFees.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {associatedFees.map((fee) => (
                <li
                  key={fee.itemId}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-2.5 pr-1 text-xs text-slate-700 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-200"
                >
                  <span className="truncate">{fee.title ?? fee.itemId}</span>
                  {typeof fee.price === "number" ? (
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {toMoney(fee.price)}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleRemoveFee(fee.itemId)}
                    disabled={disabled}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-navy-600 dark:hover:text-slate-100"
                    aria-label={t("tireCreateAssociatedFeeRemove")}
                  >
                    <X className="h-3 w-3" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("tireCreateAssociatedFeeHint")}
            </p>
          )}
        </div>
      </div>

    </section>
  );
};
