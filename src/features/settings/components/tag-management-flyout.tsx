import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { EntityManagementFlyout } from "@/shared/components/layout/entity-management-flyout";

import {
  getFamilyCapabilities,
  getFamilyLabelKey,
  type TagManagementFamily,
  type TagManagementRow,
} from "../lib/tag-management-model";

interface TagManagementFlyoutProps {
  open: boolean;
  mode: "create" | "edit";
  family: TagManagementFamily;
  row: TagManagementRow | null;
  onClose: () => void;
  onSubmit: (payload: { name: string; color?: string }) => void;
  isSubmitting: boolean;
}

const DEFAULT_COLOR = "#0E7169";

export const TagManagementFlyout = ({
  open,
  mode,
  family,
  row,
  onClose,
  onSubmit,
  isSubmitting,
}: TagManagementFlyoutProps) => {
  const t = useTranslations("settingsTags");
  const [name, setName] = useState("");
  const [color, setColor] = useState(DEFAULT_COLOR);

  const capabilities = useMemo(
    () => (mode === "edit" && row ? row.capabilities : getFamilyCapabilities(family)),
    [mode, row, family]
  );

  useEffect(() => {
    if (!open) return;
    setName(row?.name ?? "");
    setColor(row?.color ?? DEFAULT_COLOR);
  }, [open, row]);

  const submitDisabled = name.trim().length === 0 || isSubmitting;
  const title =
    mode === "edit"
      ? t("flyout.editTitle", { name: row?.name ?? "" })
      : t("flyout.createTitle", { family: t(getFamilyLabelKey(family)) });

  return (
    <EntityManagementFlyout
      open={open}
      onClose={onClose}
      titleId="tag-management-flyout-title"
      title={title}
      description={t("flyout.subtitle")}
      headerActions={
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-[#243044] dark:text-slate-300 dark:hover:bg-[#1A2234]"
          aria-label={t("close")}
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200">
                {t("flyout.nameLabel")}
              </span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100"
                placeholder={t("flyout.namePlaceholder")}
              />
            </label>
            {capabilities.canColorize ? (
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-800 dark:text-slate-200">
                  {t("flyout.colorLabel")}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(event) => setColor(event.target.value)}
                    className="h-10 w-14 cursor-pointer rounded-md border border-slate-200 bg-white px-1 dark:border-[#243044] dark:bg-[#111827]"
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(event) => setColor(event.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100"
                  />
                </div>
              </label>
            ) : null}
          </div>
        </div>
        <footer className="shrink-0 border-t border-slate-200 px-6 py-4 dark:border-[#243044]">
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
              {t("cancel")}
            </Button>
            <Button
              type="button"
              onClick={() => onSubmit({ name: name.trim(), color: capabilities.canColorize ? color : undefined })}
              disabled={submitDisabled}
            >
              {isSubmitting ? t("saving") : t("save")}
            </Button>
          </div>
        </footer>
      </div>
    </EntityManagementFlyout>
  );
};

