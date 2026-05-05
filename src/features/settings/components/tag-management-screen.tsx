"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { useLocation } from "@/shared/providers/location-provider";

import { useTagManagement } from "../hooks/use-tag-management";
import {
  TagManagementFamily,
  type TagManagementFamily as TagFamily,
  type TagManagementRow,
} from "../lib/tag-management-model";
import { TagManagementFilters } from "./tag-management-filters";
import { TagManagementFlyout } from "./tag-management-flyout";
import { TagManagementTable } from "./tag-management-table";

export const TagManagementScreen = () => {
  const t = useTranslations("settingsTags");
  const tCommon = useTranslations("common");
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [familyFilter, setFamilyFilter] = useState<TagFamily | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const [flyoutMode, setFlyoutMode] = useState<"create" | "edit">("create");
  const [activeFamily, setActiveFamily] = useState<TagFamily>(TagManagementFamily.WORKBOARD);
  const [activeRow, setActiveRow] = useState<TagManagementRow | null>(null);

  const { rows, loading, error, createMutation, updateMutation, archiveMutation } = useTagManagement(
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  const families = useMemo(
    () =>
      Array.from(
        new Set(rows.map((row) => row.family))
      ).sort(),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    return rows.filter((row) => {
      if (familyFilter !== "all" && row.family !== familyFilter) {
        return false;
      }
      if (!needle) return true;
      return (
        row.name.toLowerCase().includes(needle) ||
        row.scope.toLowerCase().includes(needle) ||
        row.family.toLowerCase().includes(needle)
      );
    });
  }, [rows, familyFilter, searchTerm]);

  async function handleSubmit(payload: { name: string; color?: string }) {
    try {
      if (flyoutMode === "edit" && activeRow) {
        await updateMutation.mutateAsync({ row: activeRow, ...payload });
      } else {
        await createMutation.mutateAsync({
          family: activeFamily,
          ...payload,
        });
      }
      toast.success(t("saveSuccess"));
      setFlyoutOpen(false);
    } catch (mutationError) {
      const message = mutationError instanceof Error ? mutationError.message : t("saveError");
      toast.error(message);
    }
  }

  async function handleArchive(row: TagManagementRow) {
    try {
      await archiveMutation.mutateAsync(row);
      toast.success(t("archiveSuccess"));
    } catch (mutationError) {
      const message = mutationError instanceof Error ? mutationError.message : t("archiveError");
      toast.error(message);
    }
  }

  function handleCreate() {
    setFlyoutMode("create");
    setActiveRow(null);
    setActiveFamily(familyFilter === "all" ? TagManagementFamily.WORKBOARD : familyFilter);
    setFlyoutOpen(true);
  }

  function handleEdit(row: TagManagementRow) {
    setFlyoutMode("edit");
    setActiveRow(row);
    setActiveFamily(row.family);
    setFlyoutOpen(true);
  }

  const isFlyoutSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#243044] dark:bg-[#111827]">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{t("title")}</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t("subtitle")}</p>
          </div>
          <Button type="button" onClick={handleCreate}>
            {t("create")}
          </Button>
        </div>

        <TagManagementFilters
          family={familyFilter}
          onFamilyChange={setFamilyFilter}
          families={families}
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
        />

        <div className="mt-4">
          {locationLoading || loading ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-300">
              {tCommon("loading")}
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
              {error.message}
            </div>
          ) : (
            <TagManagementTable
              rows={filteredRows}
              onEdit={handleEdit}
              onArchive={handleArchive}
              archiveBusyId={archiveMutation.isPending ? archiveMutation.variables?.id ?? null : null}
            />
          )}
        </div>
      </section>

      <TagManagementFlyout
        open={flyoutOpen}
        mode={flyoutMode}
        family={activeFamily}
        row={activeRow}
        onClose={() => setFlyoutOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={isFlyoutSubmitting}
      />
    </>
  );
};
