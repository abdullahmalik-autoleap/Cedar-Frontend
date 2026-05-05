"use client";

import { Check, Disc, X, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";

import { Checkbox } from "@/shared/components/ui/checkbox";
import { Chip } from "@/shared/components/ui/chip";
import { cn } from "@/shared/lib/cn";

import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";

import {
  WARRANTY_LIFETIME_MONTHS,
  formatWarrantyBrandPills,
  formatWarrantyCoveragePrimary,
  formatWarrantyMoney,
  formatWarrantyPercent,
  resolveWarrantyItemType,
} from "@/features/catalog/lib/warranty-row-formatters";

import { WarrantyActionsCell } from "./warranty-cells/warranty-actions-cell";
import { WarrantyStatusCell } from "./warranty-cells/warranty-status-cell";

export interface WarrantyCardProps {
  row: CatalogWarrantyRow;
  selected: boolean;
  onToggle: (id: string) => void;
  onClick: (row: CatalogWarrantyRow) => void;
  onEdit: (row: CatalogWarrantyRow) => void;
  onDuplicate: (row: CatalogWarrantyRow) => void;
  onToggleActive: (row: CatalogWarrantyRow, nextActive: boolean) => void;
  onDelete: (row: CatalogWarrantyRow) => void;
}

/**
 * SaaS-style warranty card with explicit visual zones:
 *
 *   ┌──── teal/slate accent strip ────┐
 *   │  [icon]  Plan name        [● Active] [⋮]
 *   │          Passenger tire
 *   │
 *   │   $39.99
 *   │   per part
 *   │   $1 min · $40 max
 *   │  ─────────────────────────────────────
 *   │   36 mo     12 mo     ✓ Taxable
 *   │   REPLAC.   PRORATED  TAX
 *   │
 *   │   COVERS
 *   │   [Michelin] [Goodyear] [+2]
 *   └─────────────────────────────────────────┘
 *
 * Pricing is the visual anchor (largest type). All static "Label: value" rows
 * are flipped to value-on-top with a tracked uppercase caption underneath.
 */
export function WarrantyCard({
  row,
  selected,
  onToggle,
  onClick,
  onEdit,
  onDuplicate,
  onToggleActive,
  onDelete,
}: WarrantyCardProps) {
  const t = useTranslations("catalog");
  const name = (row.title?.trim() ?? "") || "—";
  const itemType = resolveWarrantyItemType(row);
  const isTire = itemType === "tire";

  const accent: AccentTokens = isTire ? TIRE_TOKENS : PART_TOKENS;
  const Icon = isTire ? Disc : Wrench;

  const coveragePrimary = formatWarrantyCoveragePrimary(row);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(row)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick(row);
        }
      }}
      aria-label={t("warrantyEditRowAria", { name })}
      className={cn(
        "group/card relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-white transition-shadow duration-150",
        "focus:outline-none focus-visible:ring-2",
        accent.focusRing,
        selected
          ? cn("shadow-sm", accent.borderSelected, accent.bgSelected)
          : "border-slate-200 hover:shadow-[0_2px_12px_rgba(15,23,42,0.06)] hover:border-slate-300 dark:border-navy-700 dark:hover:border-navy-600",
      )}
    >
      <div aria-hidden className={cn("h-1.5 w-full", accent.strip)} />

      <div className="flex flex-1 flex-col gap-5 p-5">
        <header className="flex items-start gap-3">
          <div
            className="pt-0.5"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <Checkbox
              size="sm"
              checked={selected}
              onChange={() => onToggle(row._id)}
              aria-label={t("warrantyToggleRowAria", { name })}
            />
          </div>

          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
              accent.tileBg,
              accent.tileText,
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(row);
                }}
                className="truncate text-left text-[15px] font-semibold leading-tight text-slate-900 hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-300"
              >
                {name}
              </button>
              {row.autoAddEligible ? (
                <Chip
                  label={t("warrantyAutoAddPill")}
                  variant="teal"
                  size="xs"
                  title={t("warrantyAutoAddTooltip")}
                />
              ) : null}
            </div>
            {coveragePrimary && coveragePrimary !== "—" ? (
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {coveragePrimary}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <WarrantyStatusCell row={row} />
            <div onClick={(event) => event.stopPropagation()}>
              <WarrantyActionsCell
                row={row}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onToggleActive={onToggleActive}
                onDelete={onDelete}
              />
            </div>
          </div>
        </header>

        <PricingHero row={row} />

        <MetadataRow row={row} />

        <CoversFooter row={row} accent={accent} />
      </div>
    </div>
  );
}

interface AccentTokens {
  strip: string;
  tileBg: string;
  tileText: string;
  borderSelected: string;
  bgSelected: string;
  focusRing: string;
  pillBg: string;
  pillText: string;
  pillRing: string;
}

const TIRE_TOKENS: AccentTokens = {
  strip: "bg-teal-500 dark:bg-teal-400",
  tileBg: "bg-teal-50 dark:bg-teal-500/15",
  tileText: "text-teal-600 dark:text-teal-300",
  borderSelected: "border-teal-400/80 border-[1.5px] dark:border-teal-500/60",
  bgSelected: "bg-teal-50/30 dark:bg-teal-500/5",
  focusRing: "focus-visible:ring-teal-500/40",
  pillBg: "bg-teal-50/70 dark:bg-teal-500/10",
  pillText: "text-teal-700 dark:text-teal-300",
  pillRing: "ring-teal-200/60 dark:ring-teal-500/25",
};

const PART_TOKENS: AccentTokens = {
  strip: "bg-slate-400 dark:bg-slate-500",
  tileBg: "bg-slate-100 dark:bg-navy-800",
  tileText: "text-slate-600 dark:text-slate-300",
  borderSelected: "border-slate-400/80 border-[1.5px] dark:border-slate-500/60",
  bgSelected: "bg-slate-50/60 dark:bg-navy-800/40",
  focusRing: "focus-visible:ring-slate-500/40",
  pillBg: "bg-slate-100 dark:bg-navy-800",
  pillText: "text-slate-700 dark:text-slate-200",
  pillRing: "ring-slate-200/70 dark:ring-navy-600",
};

function PricingHero({ row }: { row: CatalogWarrantyRow }) {
  const t = useTranslations("catalog");
  const pricing = row.pricingConfig;
  const itemType = resolveWarrantyItemType(row);

  if (!pricing) {
    return (
      <div className="text-sm text-slate-400 italic dark:text-slate-500">
        {t("warrantyCardPricingNotSet")}
      </div>
    );
  }

  if (pricing.mode === "fixed") {
    const unit = itemType === "part" ? t("warrantyCardPerPart") : t("warrantyCardPerTire");
    return (
      <div className="flex flex-col">
        <span className="font-mono text-[28px] font-semibold leading-none text-slate-900 tabular-nums dark:text-slate-50">
          {formatWarrantyMoney(pricing.amount)}
        </span>
        <span className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{unit}</span>
      </div>
    );
  }

  const minMaxParts: string[] = [];
  if (pricing.min != null) {
    minMaxParts.push(t("warrantyCardMinSuffix", { value: formatWarrantyMoney(pricing.min) }));
  }
  if (pricing.max != null) {
    minMaxParts.push(t("warrantyCardMaxSuffix", { value: formatWarrantyMoney(pricing.max) }));
  }

  return (
    <div className="flex flex-col">
      <span className="font-mono text-[28px] font-semibold leading-none text-slate-900 tabular-nums dark:text-slate-50">
        {formatWarrantyPercent(pricing.rate)}
      </span>
      <span className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        {t("warrantyCardOfRetail")}
      </span>
      {minMaxParts.length > 0 ? (
        <span className="mt-1 font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
          {minMaxParts.join(" · ")}
        </span>
      ) : null}
    </div>
  );
}

function MetadataRow({ row }: { row: CatalogWarrantyRow }) {
  const t = useTranslations("catalog");

  const replacement = formatReplacement(row.replacementPeriodMonths, t);
  const prorated = formatProrated(row.proratedPeriodMonths, t);
  // Default to "Taxable" when value isn't set on the row — defensive case;
  // see the no-em-dash rule for cards.
  const taxable = row.taxable !== false;

  return (
    <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 dark:border-navy-700">
      <MetaItem caption={t("warrantyCardMetaReplacement")}>
        <MonoMetaValue value={replacement.value} muted={replacement.muted} />
      </MetaItem>
      <MetaItem caption={t("warrantyCardMetaProrated")}>
        <MonoMetaValue value={prorated.value} muted={prorated.muted} />
      </MetaItem>
      <MetaItem caption={t("warrantyCardMetaTax")}>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 text-sm font-semibold",
            taxable ? "text-slate-800 dark:text-slate-100" : "text-slate-500 dark:text-slate-400",
          )}
        >
          {taxable ? (
            <Check
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              strokeWidth={2.5}
              aria-hidden
            />
          ) : (
            <X
              className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500"
              strokeWidth={2.5}
              aria-hidden
            />
          )}
          {taxable ? t("warrantyCardTaxable") : t("warrantyCardNonTaxable")}
        </span>
      </MetaItem>
    </div>
  );
}

function MonoMetaValue({ value, muted }: { value: string; muted: boolean }) {
  if (muted) {
    return (
      <span className="text-xs font-normal italic text-slate-400 dark:text-slate-500">
        {value}
      </span>
    );
  }
  return (
    <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums dark:text-slate-100">
      {value}
    </span>
  );
}

function MetaItem({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="truncate">{children}</div>
      <div className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {caption}
      </div>
    </div>
  );
}

function CoversFooter({ row, accent }: { row: CatalogWarrantyRow; accent: AccentTokens }) {
  const t = useTranslations("catalog");
  const pills = formatWarrantyBrandPills(row.brandProductGroups, {
    listVisibleLimit: 3,
    allBrandsLabel: t("warrantyCardCoversAll"),
    exceptLabel: (name) => t("warrantyCardCoversExcept", { name }),
  });

  return (
    <div className="mt-auto flex flex-col gap-1.5 pt-1">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {t("warrantyCardMetaCovers")}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {pills.kind === "single" ? (
          <BrandPill label={pills.label} accent={accent} wide />
        ) : (
          <>
            {pills.names.map((n) => (
              <BrandPill key={n} label={n} accent={accent} />
            ))}
            {pills.overflow > 0 ? (
              <BrandPill
                label={t("warrantyCardCoversOverflow", { count: pills.overflow })}
                accent={accent}
                muted
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function BrandPill({
  label,
  accent,
  wide,
  muted,
}: {
  label: string;
  accent: AccentTokens;
  wide?: boolean;
  muted?: boolean;
}) {
  return (
    <span
      title={label}
      className={cn(
        "inline-flex max-w-full items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        wide ? "px-2.5" : "",
        muted
          ? "bg-slate-50 text-slate-500 ring-slate-200/70 dark:bg-navy-800 dark:text-slate-400 dark:ring-navy-600"
          : cn(accent.pillBg, accent.pillText, accent.pillRing),
      )}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}

interface FormattedMetaValue {
  value: string;
  /** When true, render the value in a muted/italic style instead of the bold mono treatment. */
  muted: boolean;
}

function formatReplacement(
  months: number | null | undefined,
  t: (k: string, values?: Record<string, string | number | Date>) => string,
): FormattedMetaValue {
  // Defensive default — seed data always has this; show "Lifetime" rather
  // than an em-dash so the card never reads as broken.
  if (typeof months !== "number" || months <= 0) {
    return { value: t("warrantyCardLifetime"), muted: false };
  }
  if (months >= WARRANTY_LIFETIME_MONTHS) {
    return { value: t("warrantyCardLifetime"), muted: false };
  }
  return { value: t("warrantyCardMonthsShort", { n: months }), muted: false };
}

function formatProrated(
  months: number | null | undefined,
  t: (k: string, values?: Record<string, string | number | Date>) => string,
): FormattedMetaValue {
  if (typeof months !== "number" || months <= 0) {
    return { value: t("warrantyCardNoProrated"), muted: true };
  }
  return { value: t("warrantyCardMonthsShort", { n: months }), muted: false };
}
