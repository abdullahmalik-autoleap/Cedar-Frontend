import { Suspense } from "react";

import { CalendarScreen } from "@/features/calendar";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function CalendarPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.CALENDAR} />
      <CalendarScreen />
    </Suspense>
  );
}
