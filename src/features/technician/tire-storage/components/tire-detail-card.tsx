"use client"; // Client: interactive tire detail card with editable + view modes

import { ChevronRight, Loader2, Search } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { AppBottomSheet } from "@/shared/components/ui/app-bottom-sheet";
import { AppInfoChip } from "@/shared/components/ui/app-info-chip";
import { AppInputField } from "@/shared/components/ui/app-input-field";
import { AppSelectionChip } from "@/shared/components/ui/app-selection-chip";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { TireBrandOption, TireStorageItemTire } from "../types";
import { SEASONALITY_OPTIONS, RIM_TYPES } from "../types";

// ── Types ────────────────────────────────────────────

interface TireDetailCardProps {
  tire: TireStorageItemTire;
  index: number;
  isEditable: boolean;
  hideHeader?: boolean;
  onUpdate?: (updated: TireStorageItemTire) => void;
  brands?: TireBrandOption[];
  isBrandsLoading?: boolean;
}

// ── Component ────────────────────────────────────────

export const TireDetailCard = ({
  tire,
  index,
  isEditable,
  hideHeader = false,
  onUpdate,
  brands = [],
  isBrandsLoading = false,
}: TireDetailCardProps) => {
  const t = useTranslations("techTireStorage");
  const [isBrandSheetOpen, setIsBrandSheetOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");
  const modelInputRef = useRef<HTMLInputElement>(null);

  const positionLabel =
    tire.tireLabel === "FL" ? t("frontLeft") :
    tire.tireLabel === "FR" ? t("frontRight") :
    tire.tireLabel === "RL" ? t("rearLeft") :
    tire.tireLabel === "RR" ? t("rearRight") :
    `${t("tire")} ${index + 1}`;

  const handleFieldChange = (field: keyof TireStorageItemTire, value: string) => {
    if (!onUpdate) return;
    onUpdate({ ...tire, [field]: value });
  };

  const handleBrandSelect = (brand: TireBrandOption) => {
    onUpdate?.({
      ...tire,
      brand: { brandId: brand._id, name: brand.name },
    });
    setIsBrandSheetOpen(false);
    setBrandSearch("");
    setTimeout(() => modelInputRef.current?.focus(), 100);
  };

  const filteredBrands = brandSearch
    ? brands.filter((b) => b.name.toLowerCase().includes(brandSearch.toLowerCase()))
    : brands;

  return (
    <>
      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        {!hideHeader && (
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <span className={cn(textStyle.label, "text-slate-900")}>
              {positionLabel}
            </span>
            {tire.size && (
              <AppInfoChip label={tire.size} type="simple" />
            )}
          </div>
        )}

        <div className="space-y-3 p-4">
          {/* Brand */}
          <DetailRow label={t("brand")}>
            {isEditable ? (
              <button
                type="button"
                onClick={() => setIsBrandSheetOpen(true)}
                className={cn(
                  "flex h-[50px] w-full items-center justify-between rounded-full border border-slate-200 bg-white px-4 text-left transition-colors",
                )}
              >
                <span
                  className={cn(
                    textStyle.body,
                    tire.brand?.name ? "text-slate-900" : "text-slate-400",
                  )}
                >
                  {tire.brand?.name || t("selectBrand")}
                </span>
                {isBrandsLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                )}
              </button>
            ) : (
              <span className={cn(textStyle.bodyMedium, "text-slate-900")}>{tire.brand?.name || "—"}</span>
            )}
          </DetailRow>

          {/* Model */}
          <DetailRow label={t("model")}>
            {isEditable ? (
              <AppInputField
                inputRef={modelInputRef}
                placeholder={t("enterModel")}
                value={tire.model ?? ""}
                onChange={(val) => handleFieldChange("model", val)}
              />
            ) : (
              <span className={cn(textStyle.bodyMedium, "text-slate-900")}>{tire.model || "—"}</span>
            )}
          </DetailRow>

          {/* Seasonality */}
          <DetailRow label={t("seasonality")}>
            {isEditable ? (
              <div className="flex flex-wrap gap-1.5">
                {SEASONALITY_OPTIONS.map((opt) => (
                  <AppSelectionChip
                    key={opt.value}
                    label={opt.label}
                    selected={tire.seasonality === opt.value}
                    onTap={() => handleFieldChange("seasonality", opt.value)}
                  />
                ))}
              </div>
            ) : (
              <span className={cn(textStyle.bodyMedium, "text-slate-900 capitalize")}>{tire.seasonality || "—"}</span>
            )}
          </DetailRow>

          {/* Rim Type */}
          <DetailRow label={t("rimType")}>
            {isEditable ? (
              <div className="flex flex-wrap gap-1.5">
                {RIM_TYPES.map((rt) => (
                  <AppSelectionChip
                    key={rt}
                    label={rt}
                    selected={tire.rimType === rt}
                    onTap={() => handleFieldChange("rimType", rt)}
                  />
                ))}
              </div>
            ) : (
              <span className={cn(textStyle.bodyMedium, "text-slate-900")}>{tire.rimType || "—"}</span>
            )}
          </DetailRow>

          {/* Tread Depth — read-only only (captured via inspection) */}
          {!isEditable && (
            <DetailRow label={t("treadDepth")}>
              <span className={cn(textStyle.bodyMedium, "text-slate-900")}>
                {tire.treadDepth ? `${tire.treadDepth} mm` : "—"}
              </span>
            </DetailRow>
          )}

          {/* Location info (view-only) */}
          {tire.storageLocation?.name && (
            <DetailRow label={t("storageLocation")}>
              <span className={cn(textStyle.bodyMedium, "text-slate-900")}>{tire.storageLocation.name}</span>
            </DetailRow>
          )}
          {tire.storageBin?.name && (
            <DetailRow label={t("storageBin")}>
              <span className={cn(textStyle.bodyMedium, "text-slate-900")}>{tire.storageBin.name}</span>
            </DetailRow>
          )}
        </div>
      </div>

      {/* Brand picker bottom sheet */}
      <AppBottomSheet
        open={isBrandSheetOpen}
        onDismiss={() => {
          setIsBrandSheetOpen(false);
          setBrandSearch("");
        }}
        title={t("selectBrand")}
      >
        {/* Search */}
        <div className="sticky top-0 z-10 bg-white pb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder={t("searchBrands")}
              autoFocus
              className={cn(
                "w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-9",
                textStyle.bodyMedium,
                "text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none",
              )}
            />
          </div>
        </div>

        {/* Brand list */}
        {isBrandsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
          </div>
        ) : filteredBrands.length === 0 ? (
          <p className={cn("py-8 text-center", textStyle.bodyMedium, "text-slate-400")}>
            {brandSearch ? t("noBrandsFound") : t("noBrandsAvailable")}
          </p>
        ) : (
          <div className="flex flex-col">
            {filteredBrands.map((brand) => (
              <button
                key={brand._id}
                type="button"
                onClick={() => handleBrandSelect(brand)}
                className={cn(
                  "flex items-center px-3 py-3 text-left transition-colors rounded-xl",
                  tire.brand?.name === brand.name
                    ? "bg-teal-50 text-teal-700"
                    : "hover:bg-slate-50 text-slate-900",
                )}
              >
                <span className={cn(textStyle.bodyMedium)}>{brand.name}</span>
              </button>
            ))}
          </div>
        )}
      </AppBottomSheet>
    </>
  );
};

// ── Internal ─────────────────────────────────────────

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
}

const DetailRow = ({ label, children }: DetailRowProps) => (
  <div className="flex flex-col gap-1">
    <label className={cn(textStyle.captionMedium, "text-slate-500")}>{label}</label>
    {children}
  </div>
);
