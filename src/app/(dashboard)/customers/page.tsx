import { Suspense } from "react";

import { CustomersListScreen } from "@/features/customers";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function CustomersPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.CUSTOMERS} />
      <CustomersListScreen />
    </Suspense>
  );
}
