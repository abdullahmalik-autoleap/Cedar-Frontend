import { Suspense } from "react";

import { AccountsPayableScreen } from "@/features/accounts-payable";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";
import { RouteSectionSkeleton } from "@/shared/components/layout/route-section-skeleton";

export default function AccountsPayablePage() {
  return (
    <Suspense fallback={<RouteSectionSkeleton />}>
      <FeatureViewTracker feature={FeatureKey.ACCOUNTS_PAYABLE} />
      <AccountsPayableScreen />
    </Suspense>
  );
}
