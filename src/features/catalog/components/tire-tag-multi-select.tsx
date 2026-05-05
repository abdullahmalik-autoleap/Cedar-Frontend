"use client";

import { useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { CatalogItemTagRef } from "@/features/catalog/lib/catalog-api-types";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useFormContext, useWatch } from "react-hook-form";

import { useDropdownDismiss } from "@/shared/hooks/use-dropdown-dismiss";

import type { TireCreateFormValues } from "@/features/catalog/lib/tire-create-schema";

interface TireTagMultiSelectProps {
  disabled: boolean;
  companyId: string | null;
  shopId: string | null;
  availableTags: CatalogItemTagRef[];
}

interface SelectableTag {
  _id: string;
  categoryId?: string;
  name?: string;
}

export const TireTagMultiSelect = ({
  disabled,
  companyId,
  shopId,
  availableTags,
}: TireTagMultiSelectProps) => {
  const t = useTranslations("catalog");
  const form = useFormContext<TireCreateFormValues>();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  // Tags created inline during this session — merged into the dropdown so the
  // user can immediately select them without a round-trip refresh.
  const [createdTags, setCreatedTags] = useState<CatalogItemTagRef[]>([]);
  // Separate "create" mode so search and creation use distinct inputs.
  const [createMode, setCreateMode] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const newTagInputRef = useRef<HTMLInputElement>(null);

  const selectedTags = useWatch({ control: form.control, name: "tags" }) ?? [];

  const selectableTags: SelectableTag[] = useMemo(() => {
    const merged = [...createdTags, ...availableTags];
    const seen = new Set<string>();
    const out: SelectableTag[] = [];
    for (const tag of merged) {
      if (typeof tag._id !== "string" || seen.has(tag._id)) continue;
      seen.add(tag._id);
      out.push({ _id: tag._id, categoryId: tag.categoryId, name: tag.name });
    }
    return out;
  }, [availableTags, createdTags]);

  const filteredTags = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return selectableTags;
    return selectableTags.filter((tag) => tag.name?.toLowerCase().includes(term));
  }, [selectableTags, search]);

  const trimmedNewTagName = newTagName.trim();
  const isDuplicateNewTag = selectableTags.some(
    (tag) => tag.name?.toLowerCase() === trimmedNewTagName.toLowerCase()
  );
  const canCreateTag = trimmedNewTagName.length > 0 && !isDuplicateNewTag;

  useDropdownDismiss(open, containerRef, () => {
    setOpen(false);
    setCreateMode(false);
    setNewTagName("");
  });

  function toggleTag(tag: SelectableTag, enabled: boolean) {
    const current = form.getValues("tags") ?? [];
    if (enabled) {
      if (current.some((entry) => entry._id === tag._id)) return;
      form.setValue("tags", [...current, tag], { shouldDirty: true });
      return;
    }
    form.setValue(
      "tags",
      current.filter((entry) => entry._id !== tag._id),
      { shouldDirty: true }
    );
  }

  function removeTag(tagId: string) {
    const current = form.getValues("tags") ?? [];
    form.setValue(
      "tags",
      current.filter((entry) => entry._id !== tagId),
      { shouldDirty: true }
    );
  }

  const createTagMutation = useMutation({
    mutationFn: async (name: string) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return { _id: `tag-${Date.now()}`, name } as CatalogItemTagRef;
    },
    onSuccess: (tag) => {
      setCreatedTags((prev) =>
        prev.some((existing) => existing._id === tag._id)
          ? prev
          : [{ _id: tag._id, name: tag.name }, ...prev]
      );
      toggleTag({ _id: tag._id, name: tag.name }, true);
      setNewTagName("");
      setCreateMode(false);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : t("tireCreateTagCreateError"));
    },
  });

  function handleCreateTag() {
    if (!canCreateTag || createTagMutation.isPending) return;
    createTagMutation.mutate(trimmedNewTagName);
  }

  function openCreateMode() {
    setCreateMode(true);
    setNewTagName("");
    // Focus runs on next paint once the input mounts.
    requestAnimationFrame(() => newTagInputRef.current?.focus());
  }

  function cancelCreateMode() {
    setCreateMode(false);
    setNewTagName("");
  }

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {t("tireCreateTagsLabel")}
      </label>

      {selectedTags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {selectedTags.map((tag) => (
            <span
              key={tag._id}
              className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
            >
              {tag.name ?? tag._id}
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeTag(tag._id)}
                className="flex h-4 w-4 items-center justify-center rounded-full text-teal-700 transition-colors hover:bg-teal-100 dark:text-teal-300 dark:hover:bg-teal-800/50"
                aria-label={t("tireCreateTagsRemove", { name: tag.name ?? tag._id })}
              >
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div ref={containerRef} className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-left text-sm text-slate-900 shadow-sm transition-colors hover:border-slate-300 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:opacity-50 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:hover:border-navy-500"
        >
          <span className={selectedTags.length === 0 ? "text-slate-400 dark:text-slate-500" : ""}>
            {selectedTags.length === 0
              ? t("tireCreateTagsPlaceholder")
              : t("tireCreateTagsSelectedCount", { count: selectedTags.length })}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
            strokeWidth={1.5}
          />
        </button>

        {open ? (
          <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-navy-600 dark:bg-navy-900">
            <div className="space-y-2 border-b border-slate-100 p-2 dark:border-navy-700">
              <input
                type="text"
                autoFocus
                autoComplete="off"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("tireCreateTagsSearchPlaceholder")}
                aria-label={t("tireCreateTagsSearchPlaceholder")}
                className="h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-700/20 dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
              />

              {createMode ? (
                <div className="flex items-center gap-1.5">
                  <input
                    ref={newTagInputRef}
                    type="text"
                    autoComplete="off"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && canCreateTag) {
                        e.preventDefault();
                        handleCreateTag();
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        cancelCreateMode();
                      }
                    }}
                    placeholder={t("tireCreateTagNewPlaceholder")}
                    aria-label={t("tireCreateTagNewPlaceholder")}
                    className="h-9 flex-1 rounded-md border border-teal-300 bg-white px-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-700/20 dark:border-teal-700 dark:bg-navy-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-400/30"
                  />
                  <button
                    type="button"
                    disabled={!canCreateTag || createTagMutation.isPending}
                    onClick={handleCreateTag}
                    className="flex h-9 items-center rounded-md bg-teal-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {createTagMutation.isPending ? t("tireCreateTagCreating") : t("tireCreateTagCreateButton")}
                  </button>
                  <button
                    type="button"
                    onClick={cancelCreateMode}
                    className="flex h-9 w-9 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700 dark:hover:text-slate-200"
                    aria-label={t("tireCreateTagCancel")}
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openCreateMode}
                  className="flex w-full items-center gap-2 rounded-md border border-dashed border-teal-300 bg-teal-50/50 px-2.5 py-1.5 text-left text-sm font-medium text-teal-700 transition-colors hover:bg-teal-50 dark:border-teal-800 dark:bg-teal-900/20 dark:text-teal-300 dark:hover:bg-teal-900/30"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                  {t("tireCreateTagAddNew")}
                </button>
              )}

              {createMode && trimmedNewTagName.length > 0 && isDuplicateNewTag ? (
                <p className="text-xs text-amber-700 dark:text-amber-400" role="alert">
                  {t("tireCreateTagAlreadyExists")}
                </p>
              ) : null}
            </div>

            <ul className="max-h-56 overflow-y-auto py-1">
              {filteredTags.length === 0 ? (
                <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                  {selectableTags.length === 0
                    ? t("tireCreateTagsEmpty")
                    : t("tireCreateTagsNoMatches")}
                </li>
              ) : (
                filteredTags.map((tag) => {
                  const checked = selectedTags.some((entry) => entry._id === tag._id);
                  return (
                    <li key={tag._id}>
                      <button
                        type="button"
                        onClick={() => toggleTag(tag, !checked)}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-teal-50 dark:text-slate-200 dark:hover:bg-teal-900/30"
                      >
                        <span className="truncate">{tag.name ?? tag._id}</span>
                        {checked ? (
                          <Check className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
                        ) : null}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
};
