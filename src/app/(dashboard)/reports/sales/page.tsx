import { Suspense } from "react";

import { SalesReportScreen } from "@/features/reports";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function SalesReportPage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <SalesReportScreen />
    </Suspense>
  );
}
