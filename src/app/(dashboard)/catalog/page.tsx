import { Suspense } from "react";

import { CatalogScreen } from "@/features/catalog";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function CatalogPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.CATALOG} />
      <CatalogScreen />
    </Suspense>
  );
}
