"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { UseMutationResult } from "@tanstack/react-query";

import { EntityManagementFlyout } from "@/shared/components/layout/entity-management-flyout";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { FeatureKey, track } from "@/shared/lib/analytics";

import type { CreateLocationBody } from "@/features/inventory/types";

// ── Schema ───────────────────────────────────────────

const addLocationSchema = z.object({
  warehouse: z.string().min(1, "required"),
  aisle: z.string().optional(),
  bin: z.string().optional(),
});

type AddLocationFormValues = z.infer<typeof addLocationSchema>;

// ── Types ────────────────────────────────────────────

interface AddLocationFlyoutProps {
  open: boolean;
  onClose: () => void;
  createMutation: UseMutationResult<void, Error, CreateLocationBody>;
}

// ── Component ────────────────────────────────────────

export const AddLocationFlyout = ({
  open,
  onClose,
  createMutation,
}: AddLocationFlyoutProps) => {
  const t = useTranslations("inventory");
  const titleId = useId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddLocationFormValues>({
    resolver: zodResolver(addLocationSchema),
    defaultValues: { warehouse: "", aisle: "", bin: "" },
  });

  function handleClose() {
    reset();
    createMutation.reset();
    onClose();
  }

  function onSubmit(values: AddLocationFormValues) {
    const body: CreateLocationBody = {
      warehouse: values.warehouse.trim(),
      ...(values.aisle?.trim() ? { aisle: values.aisle.trim() } : {}),
      ...(values.bin?.trim() ? { bin: values.bin.trim() } : {}),
    };

    createMutation.mutate(body, {
      onSuccess: () => {
        track("inventory.location_created", {
          action: "location_created",
          feature: FeatureKey.INVENTORY,
        });
        toast.success(t("locCreateSuccess"));
        handleClose();
      },
      onError: () => {
        toast.error(t("locCreateError"));
      },
    });
  }

  return (
    <EntityManagementFlyout
      open={open}
      onClose={handleClose}
      titleId={titleId}
      title={t("locAddTitle")}
      description={t("locAddDescription")}
      headerActions={
        <button
          type="button"
          aria-label={t("locAddClose")}
          onClick={handleClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1A2234] dark:hover:text-slate-300"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      }
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <Input
            label={t("locFieldWarehouse")}
            placeholder={t("locFieldWarehousePlaceholder")}
            errorMessage={errors.warehouse ? t("locFieldRequired") : undefined}
            disabled={createMutation.isPending}
            {...register("warehouse")}
          />

          <Input
            label={t("locFieldAisle")}
            placeholder={t("locFieldAislePlaceholder")}
            hint={t("locFieldOptional")}
            disabled={createMutation.isPending}
            {...register("aisle")}
          />

          <Input
            label={t("locFieldBin")}
            placeholder={t("locFieldBinPlaceholder")}
            hint={t("locFieldOptional")}
            disabled={createMutation.isPending}
            {...register("bin")}
          />

          {createMutation.isError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400">
              {t("locCreateError")}
            </p>
          )}
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-[#243044]">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={createMutation.isPending}>
            {t("locAddClose")}
          </Button>
          <Button type="submit" variant="primary" loading={createMutation.isPending}>
            {t("locAddSave")}
          </Button>
        </footer>
      </form>
    </EntityManagementFlyout>
  );
};
