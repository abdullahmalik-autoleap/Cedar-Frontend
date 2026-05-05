import { Suspense } from "react";

import { ProfitabilityReportScreen } from "@/features/reports";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function ProfitabilityReportPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <ProfitabilityReportScreen />
    </Suspense>
  );
}
