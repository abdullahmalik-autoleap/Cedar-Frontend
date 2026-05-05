import { Suspense } from "react";

import { YearOverYearReportScreen } from "@/features/reports";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function YearOverYearReportPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <YearOverYearReportScreen />
    </Suspense>
  );
}
