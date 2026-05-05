"use client";

import { useTranslations } from "next-intl";

import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";
import { useLocation } from "@/shared/providers/location-provider";

import { useExistingRepairOrder } from "../hooks/use-existing-repair-order";

import { CreateRepairOrderScreen } from "./create-repair-order-screen";

interface EditRepairOrderScreenProps {
  repairOrderId: string;
}

export const EditRepairOrderScreen = ({ repairOrderId }: EditRepairOrderScreenProps) => {
  const t = useTranslations("repairOrders.create");
  const { selectedCompanyId, selectedShopId } = useLocation();
  const locationReady = selectedCompanyId != null && selectedShopId != null;

  const existingOrderQuery = useExistingRepairOrder({
    repairOrderId,
    companyId: selectedCompanyId,
    shopId: selectedShopId,
    enabled: locationReady,
  });

  if (!locationReady || existingOrderQuery.isLoading) {
    return <RouteSectionSkeleton />;
  }

  if (existingOrderQuery.isError || !existingOrderQuery.data) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
        <p className="font-semibold">{t("editLoadErrorTitle")}</p>
        <p>{t("editLoadErrorDescription")}</p>
      </div>
    );
  }

  return <CreateRepairOrderScreen existingOrder={existingOrderQuery.data} key={repairOrderId} />;
};
