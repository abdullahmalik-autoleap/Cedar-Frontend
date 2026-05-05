"use client";

import { useDeferredValue, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { parseWorkboardView, WorkboardView } from "../types";
import { useWorkboard } from "../hooks/use-workboard";
import { useWorkboardFilters } from "../hooks/use-workboard-filters";
import { useWorkboardSocket } from "../hooks/use-workboard-socket";

import { BoardToolbar } from "./board-toolbar";
import { FilterPanel } from "./filter-panel";
import { KanbanBoard } from "./kanban-board";

const TilesBoard = dynamic(() =>
  import("./tiles-board").then((m) => ({ default: m.TilesBoard }))
);

const ListBoard = dynamic(() =>
  import("./list-board").then((m) => ({ default: m.ListBoard }))
);

const LiveThroughputFunnelReportScreen = dynamic(() =>
  import("@/features/reports/components/live-throughput-funnel-report-screen").then(
    (m) => ({ default: m.LiveThroughputFunnelReportScreen })
  )
);

export const WorkBoardScreen = () => {
  const t = useTranslations("workBoard");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const view = parseWorkboardView(searchParams.get("view"));
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const {
    filters,
    setFilter,
    toggleArrayItem,
    clearFilter,
    clearAll,
    activeCount,
  } = useWorkboardFilters();

  const { columns, techs, tags, isLoading, isError, refetchAll } =
    useWorkboard(filters);

  useWorkboardSocket(filters);

  function handleViewChange(next: WorkboardView) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === WorkboardView.KANBAN) {
      params.delete("view");
    } else {
      params.set("view", next);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div
      className="flex min-h-0 flex-1 flex-col bg-slate-50 font-sans dark:bg-gray-950"
      data-testid="work-board-screen"
    >
      <div className="flex flex-1 flex-col px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t("title")}
          </h1>
        </header>

        <div className="mb-4">
          <BoardToolbar
            view={view}
            onViewChange={handleViewChange}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            activeFilterCount={activeCount}
            onToggleFilters={() => setIsFilterOpen((v) => !v)}
            filters={filters}
            onClearFilter={clearFilter}
            techs={techs}
            allTags={tags}
            createRepairOrderHref="/repair-orders/new"
          />
        </div>

        <div className="min-h-0 flex-1">
          {view === WorkboardView.THROUGHPUT ? (
            <LiveThroughputFunnelReportScreen hideHeader />
          ) : view === WorkboardView.LIST ? (
            <ListBoard
              columns={columns}
              searchTerm={deferredSearchTerm}
              isLoading={isLoading}
              isError={isError}
              onRetry={refetchAll}
              filters={filters}
              structureTags={tags}
            />
          ) : view === WorkboardView.TILES ? (
            <TilesBoard
              columns={columns}
              searchTerm={deferredSearchTerm}
              isLoading={isLoading}
              isError={isError}
              onRetry={refetchAll}
              filters={filters}
              structureTags={tags}
            />
          ) : (
            <KanbanBoard
              columns={columns}
              searchTerm={deferredSearchTerm}
              isLoading={isLoading}
              isError={isError}
              onRetry={refetchAll}
              filters={filters}
              structureTags={tags}
            />
          )}
        </div>
      </div>

      <FilterPanel
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        onToggleArrayItem={toggleArrayItem}
        onSetFilter={setFilter}
        onClearAll={clearAll}
        activeCount={activeCount}
        techs={techs}
        allTags={tags}
      />
    </div>
  );
};
