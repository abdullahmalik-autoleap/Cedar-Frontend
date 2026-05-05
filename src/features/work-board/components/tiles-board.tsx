"use client";

import { useMemo } from "react";
import { AnimatePresence } from "motion/react";
import { RefreshCw, ImageOff } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";

import type { WorkboardEnhancedTag, WorkboardOrderCard } from "../types";

import type { WorkboardColumn, WorkboardFilters } from "../types";
import { useTileShuffle } from "../hooks/use-tile-shuffle";
import { useImageColors } from "../hooks/use-image-colors";

import { VehicleTile } from "./vehicle-tile";

// ── Types ────────────────────────────────────────────

interface TilesBoardProps {
  columns: WorkboardColumn[];
  searchTerm: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  filters?: WorkboardFilters;
  structureTags: WorkboardEnhancedTag[];
}

// ── Search filter (mirrors kanban-column logic) ──────

function matchesSearch(card: WorkboardOrderCard, term: string): boolean {
  if (!term) return true;
  const lower = term.toLowerCase();
  return (
    card.code.toLowerCase().includes(lower) ||
    card.title.toLowerCase().includes(lower) ||
    (card.customer?.displayName ?? "").toLowerCase().includes(lower) ||
    (card.vehicle?.name ?? "").toLowerCase().includes(lower) ||
    (card.searchTerm ?? "").toLowerCase().includes(lower)
  );
}

// ── Component ────────────────────────────────────────

export const TilesBoard = ({
  columns,
  searchTerm,
  isLoading,
  isError,
  onRetry,
  filters,
  structureTags,
}: TilesBoardProps) => {
  const t = useTranslations("workBoard");

  const allOrders = useMemo(
    () => columns.flatMap((col) => col.orders),
    [columns]
  );

  const filtered = useMemo(
    () =>
      searchTerm
        ? allOrders.filter((o) => matchesSearch(o, searchTerm))
        : allOrders,
    [allOrders, searchTerm]
  );

  const arranged = useTileShuffle(filtered);
  const colorMap = useImageColors(arranged);

  if (isLoading || (columns.length === 0 && !isError)) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <RefreshCw className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          {t("loading")}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("loadError")}</p>
        <Button type="button" variant="primary" size="sm" onClick={onRetry}>
          {t("retryLoad")}
        </Button>
      </div>
    );
  }

  if (arranged.length === 0) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-2">
        <ImageOff className="h-8 w-8 text-gray-300 dark:text-gray-600" strokeWidth={1.5} />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {searchTerm ? t("noSearchResults") : t("emptyColumn")}
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid auto-rows-[160px] gap-1 overflow-y-auto"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
        gridAutoFlow: "dense",
      }}
    >
      <AnimatePresence mode="popLayout">
        {arranged.map((card) => (
          <VehicleTile
            key={card.orderId}
            card={card}
            color={colorMap.get(card.orderId)}
            filters={filters}
            structureTags={structureTags}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
