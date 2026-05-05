"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import type { CustomerCreateTagSelection } from "../types";
import { TagPicker } from "@/shared/components/ui/tag-picker";
import { compareTagsByName, normalizeCustomerTag } from "@/shared/lib/tag-domain";

interface CustomerTagPickerProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  selectedTags: CustomerCreateTagSelection[];
  onChange: (next: CustomerCreateTagSelection[]) => void;
}

export function CustomerTagPicker({
  companyId,
  shopId,
  locationLoading,
  selectedTags,
  onChange,
}: CustomerTagPickerProps) {
  const t = useTranslations("customers.create");
  const tCustomers = useTranslations("customers");
  const tagsQuery = {
    data: [
      { _id: "tag-1", name: "VIP", color: "#10B981", id: "tag-1", scope: "customer" },
      { _id: "tag-2", name: "Fleet", color: "#3B82F6", id: "tag-2", scope: "customer" },
      { _id: "tag-3", name: "Warranty", color: "#F59E0B", id: "tag-3", scope: "customer" },
      { _id: "tag-4", name: "Insurance", color: "#8B5CF6", id: "tag-4", scope: "customer" },
    ],
    isFetching: false,
  };

  const selectedIds = useMemo(() => new Set(selectedTags.map((tag) => tag._id)), [selectedTags]);
  const availableTags = useMemo(
    () => (tagsQuery.data ?? []).map(normalizeCustomerTag).sort(compareTagsByName),
    [tagsQuery.data]
  );

  function toggleTag(tag: CustomerCreateTagSelection) {
    if (selectedIds.has(tag._id)) {
      onChange(selectedTags.filter((item) => item._id !== tag._id));
      return;
    }
    onChange(
      [...selectedTags, tag].filter(
        (candidate, index, list) =>
          list.findIndex((entry) => entry._id === candidate._id) === index
      )
    );
  }

  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-gray-700 dark:text-gray-300">{t("tagsLabel")}</label>
      <TagPicker
        options={availableTags.map((tag) => ({
          id: tag.id,
          label: tag.name,
          color: tag.color,
          scope: tag.scope,
        }))}
        selectedIds={selectedTags.map((tag) => tag._id)}
        onToggle={(id) => {
          const selected = availableTags.find((tag) => tag.id === id);
          if (!selected) return;
          toggleTag({
            _id: selected.id,
            color: selected.color ?? "",
            name: selected.name,
            type: "customer",
          });
        }}
        isLoading={tagsQuery.isFetching}
        loadingLabel={tCustomers("tagsLoading")}
        emptyLabel={t("noTags")}
        searchPlaceholder={tCustomers("tagsSearchPlaceholder")}
        searchLabel={tCustomers("tagsSearchLabel")}
      />
    </div>
  );
}
