import { Suspense } from "react";

import { RepairOrdersScreen } from "@/features/repair-orders";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function RepairOrdersPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.REPAIR_ORDERS} />
      <RepairOrdersScreen />
    </Suspense>
  );
}
