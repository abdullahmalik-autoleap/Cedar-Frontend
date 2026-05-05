import { Suspense } from "react";

import { BusinessSummaryScreen } from "@/features/reports";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function BusinessSummaryReportPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <BusinessSummaryScreen />
    </Suspense>
  );
}
