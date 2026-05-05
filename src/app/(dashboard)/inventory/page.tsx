import { Suspense } from "react";

import { InventoryScreen } from "@/features/inventory";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function InventoryPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.INVENTORY} />
      <InventoryScreen />
    </Suspense>
  );
}
