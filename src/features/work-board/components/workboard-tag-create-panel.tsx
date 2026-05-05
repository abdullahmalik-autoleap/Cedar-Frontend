"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/shared/components/ui/button";

import type { WorkboardEnhancedTag } from "../types";

import {
  workboardCreateTagSchema,
  WorkboardTagCategory,
  type WorkboardCreateTagFormValues,
} from "../lib/create-workboard-tag-schema";

import { WorkboardTagSvg } from "./workboard-tag-svg";

const TAG_COLOR_SWATCHES = [
  "#1B263B",
  "#C62828",
  "#AD1457",
  "#EF6C00",
  "#6A1B9A",
  "#1565C0",
  "#007A7A",
  "#2E7D32",
] as const;

interface IconDraft {
  iconId: string;
  icon: string;
  iconName: string;
}

interface WorkboardTagCreatePanelProps {
  mode: "create" | "edit";
  initialTag?: WorkboardEnhancedTag;
  iconDraft: IconDraft | null;
  onOpenIconPicker: () => void;
  onBack: () => void;
  onDismiss: () => void;
  onSubmitForm: (values: WorkboardCreateTagFormValues) => void;
  isSubmitting: boolean;
}

export function WorkboardTagCreatePanel({
  mode,
  initialTag,
  iconDraft,
  onOpenIconPicker,
  onBack,
  onDismiss,
  onSubmitForm,
  isSubmitting,
}: WorkboardTagCreatePanelProps) {
  const t = useTranslations("workBoard");

  const form = useForm<WorkboardCreateTagFormValues>({
    mode: "onChange",
    resolver: zodResolver(workboardCreateTagSchema),
    defaultValues: {
      name: initialTag?.name ?? "",
      color: initialTag?.color ?? TAG_COLOR_SWATCHES[0],
      tagCategory: (initialTag?.tagCategory === WorkboardTagCategory.CUSTOM
        ? WorkboardTagCategory.CUSTOM
        : WorkboardTagCategory.SERVICE) as WorkboardCreateTagFormValues["tagCategory"],
      iconId: initialTag?.iconId ?? "",
      icon: initialTag?.icon ?? "",
      iconName: initialTag?.iconName ?? initialTag?.name ?? "",
    },
  });

  const { register, control, handleSubmit, setValue, formState } = form;

  useEffect(() => {
    if (mode === "edit" && initialTag) {
      setValue("name", initialTag.name);
      setValue("color", initialTag.color ?? TAG_COLOR_SWATCHES[0]);
      setValue(
        "tagCategory",
        initialTag.tagCategory === WorkboardTagCategory.CUSTOM
          ? WorkboardTagCategory.CUSTOM
          : WorkboardTagCategory.SERVICE
      );
      setValue("iconId", initialTag.iconId);
      setValue("icon", initialTag.icon);
      setValue("iconName", initialTag.iconName ?? initialTag.name);
    }
  }, [mode, initialTag, setValue]);

  useEffect(() => {
    if (iconDraft) {
      setValue("iconId", iconDraft.iconId);
      setValue("icon", iconDraft.icon);
      setValue("iconName", iconDraft.iconName);
    }
  }, [iconDraft, setValue]);

  const color = useWatch({ control, name: "color" });
  const iconSvg = useWatch({ control, name: "icon" });
  const iconLabel = useWatch({ control, name: "iconName" });
  const iconIdValue = useWatch({ control, name: "iconId" });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-start gap-2 border-b border-gray-100 p-3 dark:border-gray-800">
        <button
          type="button"
          onClick={onBack}
          className="rounded p-1 text-gray-500 hover:bg-slate-100 dark:hover:bg-gray-800"
          aria-label={t("tagBack")}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {mode === "create" ? t("tagCreateTitle") : t("tagEditTitle")}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t("tagCreateSubtitle")}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmitForm)}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-900 dark:text-gray-100">
            {t("tagFieldName")}
          </label>
          <input
            {...register("name")}
            placeholder={t("tagFieldNamePlaceholder")}
            className="w-full rounded-full border border-gray-200 bg-white px-3 py-2 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          />
          {formState.errors.name && (
            <p className="mt-1 text-[11px] text-red-600">{formState.errors.name.message}</p>
          )}
        </div>

        <div>
          <span className="mb-1 block text-xs font-semibold text-gray-900 dark:text-gray-100">
            {t("tagFieldColor")}
          </span>
          <div className="flex flex-wrap gap-2">
            {TAG_COLOR_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue("color", c, { shouldValidate: true })}
                className={`h-8 w-8 rounded-full border-2 ${
                  color === c ? "border-white ring-2 ring-gray-900 dark:border-gray-900 dark:ring-white" : "border-gray-200 dark:border-gray-600"
                }`}
                style={{ backgroundColor: c }}
                aria-label={t("tagColorSwatch", { color: c })}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-900 dark:text-gray-100">
            {t("tagFieldCategory")}
          </label>
          <Controller
            name="tagCategory"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              >
                <option value={WorkboardTagCategory.CUSTOM}>{t("tagCategoryCustom")}</option>
                <option value={WorkboardTagCategory.SERVICE}>{t("tagCategoryService")}</option>
              </select>
            )}
          />
        </div>

        <div>
          <span className="mb-1 block text-xs font-semibold text-gray-900 dark:text-gray-100">
            {t("tagFieldIcon")}
          </span>
          <button
            type="button"
            onClick={onOpenIconPicker}
            className="flex w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-left text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          >
            {iconIdValue ? (
              <span className="flex items-center gap-2 truncate">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center [&_svg]:max-h-5 [&_svg]:max-w-5">
                  <WorkboardTagSvg svgHtml={iconSvg} label={iconLabel || "icon"} />
                </span>
                <span className="truncate">{iconLabel || t("tagIconSelected")}</span>
              </span>
            ) : (
              <span className="text-gray-400">{t("tagIconPlaceholder")}</span>
            )}
            <span className="text-gray-400" aria-hidden>
              ▾
            </span>
          </button>
          {formState.errors.iconId && (
            <p className="mt-1 text-[11px] text-red-600">{t("tagIconRequired")}</p>
          )}
        </div>

        <div className="mt-auto flex shrink-0 items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-slate-50 dark:border-gray-700 dark:bg-gray-800 [&_svg]:max-h-7 [&_svg]:max-w-7">
            {iconSvg ? (
              <WorkboardTagSvg svgHtml={iconSvg} label={t("tagPreviewLabel")} />
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onDismiss}>
              {t("tagCancel")}
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={isSubmitting}>
              {t("tagSave")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
