import { Suspense } from "react";

import { ReportingDashboardScreen } from "@/features/reports";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function ReportingDashboardPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.DASHBOARD} section="reports_dashboard" />
      <ReportingDashboardScreen />
    </Suspense>
  );
}
