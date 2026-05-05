import { Suspense } from "react";

import { EditRepairOrderScreen } from "@/features/repair-orders";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

interface EditRepairOrderPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRepairOrderPage({ params }: EditRepairOrderPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.REPAIR_ORDERS} section="edit" />
      <EditRepairOrderScreen repairOrderId={id} />
    </Suspense>
  );
}
