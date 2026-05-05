"use client"; // Client: renders all Motor specification details inline as formatted cards

import { useEffect, useMemo, useRef } from "react";
import { AlertCircle, Droplets, Search, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";

import type {
  MotorContentListItemRaw,
  MotorListQuery,
  RequestScope,
} from "../lib/motor-types";

import {
  extractSpecificationDetail,
  findVehicleFluidSpecMatch,
  fluidAmountFromSpecsText,
  type FormattedSpecificationDetail,
  formatSpecificationDetail,
  motorSpecificationTypeFromLink,
  specificationGroundingText,
  shouldUseLegacySpecFallback,
} from "../lib/repair-guide-specification-utils";
import { useVehicleFluids } from "../../vehicle/hooks/use-vehicle-fluids";
import { pickPrimaryLink } from "../lib/repair-guide-transformers";

interface RepairGuideSpecificationsTabProps {
  shopVehicleId: string;
  items: MotorContentListItemRaw[];
  listQuery: MotorListQuery;
  filtersKey: string;
  scope: RequestScope;
  companyId: string | null;
  shopId: string | null;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  isListLoading: boolean;
  isListError: boolean;
  onGroundingItem: (row: { kind: "spec"; title: string; text: string }) => void;
}

function normalizeCardText(value: string | undefined): string {
  return value?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";
}

function cardSignature(card: SpecificationCardModel): string {
  const fieldSignature = (card.formatted?.fields ?? [])
    .map((field) => `${normalizeCardText(field.label)}:${field.lines.map(normalizeCardText).join("|")}`)
    .sort()
    .join(";");

  return [
    card.specType,
    normalizeCardText(card.formatted?.title ?? card.item.displayName),
    normalizeCardText(card.formatted?.description),
    normalizeCardText(card.legacyFluidAmount ?? card.formatted?.fluidAmount ?? card.formatted?.hero),
    fieldSignature,
  ].join("::");
}

function cardPriority(card: SpecificationCardModel): number {
  const title = normalizeCardText(card.formatted?.title ?? card.item.displayName);
  const description = normalizeCardText(card.formatted?.description);
  const combined = `${title} ${description}`;

  if (combined.includes("engine oil")) return 0;
  if (card.specType === "fluids") return 1;
  return 2;
}

function shouldRenderCard(card: SpecificationCardModel): boolean {
  if (!card.formatted) {
    return true;
  }

  const resolvedHero = card.legacyFluidAmount ?? card.formatted.fluidAmount ?? card.formatted.hero;
  if (resolvedHero?.trim()) {
    return true;
  }

  if (card.formatted.description?.trim() || card.formatted.notes.length > 0) {
    return true;
  }

  const meaningfulFields = card.formatted.fields.filter((field) => {
    const label = normalizeCardText(field.label);
    const lines = field.lines.map(normalizeCardText).filter(Boolean);

    if (lines.length === 0) {
      return false;
    }

    if (label !== "type") {
      return true;
    }

    return lines.some(
      (line) => !["system capacity", "diagram", "power"].includes(line)
    );
  });

  return meaningfulFields.length > 0;
}

export function RepairGuideSpecificationsTab({
  shopVehicleId,
  items,
  listQuery,
  filtersKey,
  scope,
  companyId,
  shopId,
  searchInput,
  onSearchInputChange,
  isListLoading,
  isListError,
  onGroundingItem,
}: RepairGuideSpecificationsTabProps) {
  const t = useTranslations("repairGuide");
  const groundedIds = useRef<Set<string>>(new Set());
  const { data: vehicleFluids } = useVehicleFluids(shopVehicleId);

  const detailQueries = items.map(() => ({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
  })) as Array<{ data: unknown; isLoading: boolean; isError: boolean; error: unknown }>;

  const cards = useMemo(
    () =>
      items.map((item, index) => {
        const link = pickPrimaryLink(item);
        const specType = motorSpecificationTypeFromLink(link);
        const query = detailQueries[index];
        const detail = extractSpecificationDetail(query?.data);
        const formatted = detail ? formatSpecificationDetail(detail, specType) : null;
        const fallbackTitle = item.displayName ?? formatted?.title ?? "";
        const matchedFluidSpec = shouldUseLegacySpecFallback(specType, fallbackTitle)
          ? findVehicleFluidSpecMatch(fallbackTitle, vehicleFluids?.fliudSpecs ?? [])
          : undefined;

        return {
          id: link ?? `${item.applicationId ?? index}`,
          item,
          specType,
          query,
          formatted,
          legacyFluidAmount: matchedFluidSpec
            ? fluidAmountFromSpecsText(matchedFluidSpec.specs)
            : undefined,
        };
      }),
    [detailQueries, items, vehicleFluids?.fliudSpecs]
  );

  const visibleCards = useMemo(() => {
    const deduped = new Map<string, SpecificationCardModel>();

    for (const card of cards) {
      const signature = cardSignature(card);
      const existing = deduped.get(signature);

      if (!existing) {
        deduped.set(signature, card);
        continue;
      }

      if (!existing.formatted && card.formatted) {
        deduped.set(signature, card);
      }
    }

    return [...deduped.values()]
      .filter(shouldRenderCard)
      .sort((a, b) => {
        const priorityDiff = cardPriority(a) - cardPriority(b);
        if (priorityDiff !== 0) return priorityDiff;

        return normalizeCardText(a.formatted?.title ?? a.item.displayName).localeCompare(
          normalizeCardText(b.formatted?.title ?? b.item.displayName)
        );
      });
  }, [cards]);

  useEffect(() => {
    for (const card of visibleCards) {
      if (!card.formatted || groundedIds.current.has(card.id)) continue;
      groundedIds.current.add(card.id);
      onGroundingItem({
        kind: "spec",
        title: card.formatted.title,
        text: specificationGroundingText(card.formatted),
      });
    }
  }, [onGroundingItem, visibleCards]);

  const loadedCount = visibleCards.filter((card) => card.formatted).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="shrink-0 rounded-lg border border-teal-700/20 bg-teal-700/10 p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-700">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t("specificationsOverviewTitle")}
            </div>
            <div>
              <p className="text-sm text-slate-700">
                {t("specificationsOverviewHint")}
              </p>
              <p className="mt-1 text-xs text-slate-700">
                {t("specificationsSummary", { loaded: loadedCount, total: items.length })}
              </p>
            </div>
          </div>

          <label className="block min-w-0 lg:w-[320px]">
            <span className="mb-2 block text-xs font-medium text-slate-700">
              {t("searchLabel")}
            </span>
            <span className="flex items-center gap-2 rounded border border-slate-200 bg-white px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={searchInput}
                onChange={(e) => onSearchInputChange(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                type="search"
                placeholder={t("searchLabel")}
              />
            </span>
          </label>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {isListLoading ? (
          <p className="text-sm text-slate-700">{t("loading")}</p>
        ) : isListError ? (
          <p className="text-sm text-red-700">{t("listError")}</p>
        ) : visibleCards.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-8 text-center text-sm text-slate-700">
            {t("specificationsNoMatch")}
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {visibleCards.map((card) => (
              <SpecificationCard key={card.id} card={card} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface SpecificationCardModel {
  id: string;
  item: MotorContentListItemRaw;
  specType: ReturnType<typeof motorSpecificationTypeFromLink>;
  query: UseQueryResult<unknown, Error> | undefined;
  formatted: FormattedSpecificationDetail | null;
  legacyFluidAmount?: string;
}

function SpecificationCard({
  card,
}: {
  card: SpecificationCardModel;
}) {
  const t = useTranslations("repairGuide");

  if (card.query?.isError) {
    return (
      <article className="rounded-lg border border-red-700/30 bg-white p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-red-700/10 p-2 text-red-700">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {card.item.displayName}
            </p>
            <p className="mt-1 text-sm text-red-700">
              {t("specificationsCardError")}
            </p>
          </div>
        </div>
      </article>
    );
  }

  if (!card.formatted) {
    return (
      <article className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-24 rounded-full bg-slate-200" />
          <div className="h-5 w-2/3 rounded bg-slate-200" />
          <div className="h-16 rounded-lg bg-slate-50" />
          <div className="grid gap-3 md:grid-cols-2">
            <div className="h-20 rounded-xl bg-slate-50" />
            <div className="h-20 rounded-xl bg-slate-50" />
          </div>
        </div>
      </article>
    );
  }

  const formatted = card.formatted;
  const typeLabel =
    formatted.type === "fluids"
      ? t("specificationsTypeFluid")
      : t("specificationsTypeSpecification");
  const amountText = card.legacyFluidAmount ?? formatted.fluidAmount;
  const resolvedHeroText = amountText ?? formatted.hero;
  const metaLabels = [typeLabel, formatted.subGroupName].filter(Boolean);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-700">
            <Droplets className="h-3.5 w-3.5 text-teal-700" />
            <span>{metaLabels.join(" · ")}</span>
          </div>

          <h3 className="text-base font-semibold text-slate-900">
            {formatted.title}
          </h3>
          {formatted.description ? (
            <p className="mt-1 text-sm text-slate-700">
              {formatted.description}
            </p>
          ) : null}
        </div>
      </div>

      {resolvedHeroText ? (
        <div className="mt-4 rounded-lg bg-slate-950 p-4 text-white">
          <p className="text-lg font-semibold leading-snug">{resolvedHeroText}</p>
        </div>
      ) : null}

      {formatted.fields.length > 0 ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {formatted.fields.map((field) => (
            <section
              key={`${formatted.title}-${field.label}`}
              className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-700">
                {field.label}
              </p>
              <div className="mt-2 space-y-1">
                {field.lines.map((line) => (
                  <p
                    key={`${field.label}-${line}`}
                    className="text-sm font-medium text-slate-900"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}

      {formatted.notes.length > 0 ? (
        <section className="mt-4 rounded-xl border border-amber-700 bg-amber-50 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
            {t("specificationsNotes")}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-amber-700">
            {formatted.notes.map((note) => (
              <li key={`${formatted.title}-${note}`}>{note}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
