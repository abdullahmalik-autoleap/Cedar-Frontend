"use client"; // Client: manages local inspection state, save/submit mutations

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { AppHeader } from "@/shared/components/ui/app-header";
import { useDebouncedAutosave } from "@/shared/hooks/use-debounced-autosave";
import { FeatureKey, track } from "@/shared/lib/analytics";
import { useLocation } from "@/shared/providers/location-provider";

import { useInspection } from "../hooks/use-inspection";
import { useInspectionMutation } from "../hooks/use-inspection-mutation";
import type {
  InspectionCategory,
  InspectionColor,
  InspectionDetail,
  InspectionItem,
} from "../types";

import { InspectionAutosaveStatus } from "./inspection-autosave-status";
import { InspectionCategorySection } from "./inspection-category";
import { InspectionMileageStatus } from "./inspection-mileage-status";
import { InspectionVehicleOverview } from "./inspection-vehicle-overview";

// ── Types ────────────────────────────────────────────

interface InspectionFormProps {
  inspectionId: string;
  estimateId: string;
  vehicleId?: string;
  returnTo?: string;
}

// ── Component ────────────────────────────────────────

export const InspectionForm = ({
  inspectionId,
  estimateId,
  vehicleId,
  returnTo,
}: InspectionFormProps) => {
  const t = useTranslations("techInspection");
  const router = useRouter();
  const backUrl = returnTo || `/tech/jobs/${estimateId}`;
  const { selectedCompanyId, selectedShopId } = useLocation();
  const { data: serverData, isLoading, isError } = useInspection(inspectionId, estimateId);
  const saveMutation = useInspectionMutation(inspectionId, estimateId);

  const [localInspection, setLocalInspection] = useState<InspectionDetail | null>(null);
  const isDirtyRef = useRef(false);

  useEffect(() => {
    if (serverData && !isDirtyRef.current) {
      setLocalInspection(structuredClone(serverData));
    }
  }, [serverData]);

  const inspection = localInspection;

  const mileage = "32150";
  const mileageUnit = "mi";
  const mileageMutationPending = false;

  const handleMileageUpdate = useCallback(
    (_newMileage: string) => {},
    []
  );

  // ── Handlers ──────────────────────────────────────

  const updateItem = useCallback(
    (categoryIdx: number, itemIdx: number, patch: Partial<InspectionItem>) => {
      isDirtyRef.current = true;
      setLocalInspection((prev) => {
        if (!prev) return prev;
        const next = structuredClone(prev);
        const item = next.category[categoryIdx]?.inspectionItems[itemIdx];
        if (!item) return prev;
        Object.assign(item, patch);
        return next;
      });
    },
    []
  );

  const handleColorChange = useCallback(
    (categoryIdx: number, itemIdx: number, colorIndex: InspectionColor) => {
      updateItem(categoryIdx, itemIdx, { colorIndex });
    },
    [updateItem]
  );

  const handleNotesChange = useCallback(
    (categoryIdx: number, itemIdx: number, notes: string) => {
      updateItem(categoryIdx, itemIdx, { notes });
    },
    [updateItem]
  );

  const handleConditionToggle = useCallback(
    (categoryIdx: number, itemIdx: number, conditionId: string) => {
      isDirtyRef.current = true;
      setLocalInspection((prev) => {
        if (!prev) return prev;
        const next = structuredClone(prev);
        const item = next.category[categoryIdx]?.inspectionItems[itemIdx];
        if (!item) return prev;
        const cond = (item.conditions ?? []).find((c) => c._id === conditionId);
        if (cond) cond.isSelected = !cond.isSelected;
        return next;
      });
    },
    []
  );

  const autosaveFn = useCallback(
    async (payload: InspectionDetail) => {
      const body = structuredClone(payload);
      if (body.inspectionStatus === "todo" || !body.inspectionStatus) {
        body.inspectionStatus = "todo";
      }
      await saveMutation.mutateAsync(body);
    },
    [saveMutation]
  );

  const { autosaveStatus, flush } = useDebouncedAutosave({
    value: localInspection as InspectionDetail,
    save: autosaveFn,
    isPaused: localInspection === null,
  });

  const handleSubmit = useCallback(async () => {
    if (!localInspection) return;
    await flush();
    const body = structuredClone(localInspection);
    body.inspectionStatus = "completed";
    setLocalInspection(body);
    await saveMutation.mutateAsync(body);
    track("technician.inspection_submitted", {
      company_id: selectedCompanyId ?? undefined,
      inspection_id: inspectionId,
      estimate_id: estimateId,
      feature: FeatureKey.TECHNICIAN,
      inspection_title: localInspection.title,
      category_count: localInspection.category.length,
      shop_id: selectedShopId ?? undefined,
    });
    router.push(backUrl);
  }, [localInspection, saveMutation, router, backUrl, flush, inspectionId, estimateId]);

  const handleBack = useCallback(async () => {
    await flush();
    router.push(backUrl);
  }, [flush, router, backUrl]);

  // ── Loading / Error ──────────────────────────────────

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <p className="text-red-700 text-sm">{t("loadError")}</p>
        <AppButton text={t("goBack")} onPress={() => router.push(backUrl)} buttonType="outlined" />
      </div>
    );
  }

  if (isLoading || !inspection) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA] min-h-dvh">
      <AppHeader
        title={inspection.title}
        onBack={saveMutation.isPending ? undefined : handleBack}
        rightIcon={<InspectionAutosaveStatus status={autosaveStatus} />}
      />

      {/* Scrollable body */}
      <div className="overflow-y-auto px-4 pt-6 pb-8">
        <InspectionMileageStatus
          inspection={inspection}
          mileage={mileage}
          mileageUnit={mileageUnit}
          onMileageUpdate={handleMileageUpdate}
          isSavingMileage={mileageMutationPending}
        />

        <InspectionVehicleOverview />

        {inspection.category.map((cat: InspectionCategory, catIdx: number) => (
          <InspectionCategorySection
            key={cat.categoryId}
            category={cat}
            categoryIndex={catIdx}
            estimateId={estimateId}
            inspectionId={inspectionId}
            onColorChange={(itemIdx, colorIndex) =>
              handleColorChange(catIdx, itemIdx, colorIndex)
            }
            onNotesChange={(itemIdx, notes) =>
              handleNotesChange(catIdx, itemIdx, notes)
            }
            onConditionToggle={(itemIdx, conditionId) =>
              handleConditionToggle(catIdx, itemIdx, conditionId)
            }
          />
        ))}

        <AppButton
          text={saveMutation.isPending ? t("saving") : t("submit")}
          onPress={handleSubmit}
          buttonStyle={saveMutation.isPending ? "disabled" : "primary"}
          expand
          className="mt-4"
        />
      </div>
    </div>
  );
};
