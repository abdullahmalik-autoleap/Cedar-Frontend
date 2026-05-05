import { Suspense } from "react";

import { WorkBoardScreen } from "@/features/work-board";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function WorkBoardPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.WORK_BOARD} />
      <WorkBoardScreen />
    </Suspense>
  );
}
