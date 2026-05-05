import { Suspense } from "react";

import { CreateRepairOrderScreen } from "@/features/repair-orders";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function NewRepairOrderPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.REPAIR_ORDERS} section="create" />
      <CreateRepairOrderScreen />
    </Suspense>
  );
}
