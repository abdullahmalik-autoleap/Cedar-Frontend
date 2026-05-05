"use client";

import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import { CatalogTableEmptyHintRow } from "@/features/catalog/components/catalog-table-empty-hint-row";
import {
  ConcernSortableRow,
  ConcernStaticRow,
  concernsTableThMuted,
} from "@/features/concerns/components/concerns-table-rows";
import type { Concern } from "@/features/concerns/types";

interface ConcernsTableProps {
  concerns: Concern[];
  activeLocale: string;
  onEdit: (concern: Concern) => void;
  onArchive: (concern: Concern) => void;
  loading?: boolean;
  emptyHint?: string | null;
  sortable?: boolean;
  onReorder?: (ordered: Concern[]) => void;
}

export const ConcernsTable = ({
  concerns,
  activeLocale,
  onEdit,
  onArchive,
  loading = false,
  emptyHint = null,
  sortable = false,
  onReorder,
}: ConcernsTableProps) => {
  const t = useTranslations("catalog");
  const columnCount = sortable ? 6 : 5;
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id || !onReorder) {
      return;
    }

    const oldIndex = concerns.findIndex((item) => item.id === active.id);
    const newIndex = concerns.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) {
      return;
    }

    onReorder(arrayMove(concerns, oldIndex, newIndex));
  }

  const tableBody = (
    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
      {!loading && concerns.length === 0 && emptyHint ? (
        <CatalogTableEmptyHintRow colSpan={columnCount} message={emptyHint} />
      ) : sortable ? (
        <SortableContext items={concerns.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          {concerns.map((concern) => (
            <ConcernSortableRow
              key={concern.id}
              concern={concern}
              activeLocale={activeLocale}
              onEdit={onEdit}
              onArchive={onArchive}
              disabled={loading}
            />
          ))}
        </SortableContext>
      ) : (
        concerns.map((concern) => (
          <ConcernStaticRow
            key={concern.id}
            concern={concern}
            activeLocale={activeLocale}
            onEdit={onEdit}
            onArchive={onArchive}
          />
        ))
      )}
    </tbody>
  );

  const table = (
    <ScrollableTable loading={loading} embedded>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            {sortable ? (
              <th scope="col" className={`${concernsTableThMuted} w-10`}>
                <span className="sr-only">{t("concernsColumnOrder")}</span>
              </th>
            ) : null}
            <th scope="col" className={concernsTableThMuted}>
              {t("concernsColumnName")}
            </th>
            <th scope="col" className={concernsTableThMuted}>
              {t("concernsColumnScope")}
            </th>
            <th scope="col" className={concernsTableThMuted}>
              {t("concernsColumnType")}
            </th>
            <th scope="col" className={concernsTableThMuted}>
              {t("concernsColumnLinkedServices")}
            </th>
            <th scope="col" className={`${concernsTableThMuted} text-right`}>
              {t("concernsColumnActions")}
            </th>
          </tr>
        </thead>
        {tableBody}
      </table>
    </ScrollableTable>
  );

  if (sortable && onReorder) {
    return (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        {table}
      </DndContext>
    );
  }

  return table;
};
