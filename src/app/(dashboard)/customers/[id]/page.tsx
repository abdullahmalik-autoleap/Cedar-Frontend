import { CustomerDetailScreen } from "@/features/customers";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";

export default function CustomerDetailPage() {
  return (
    <>
      <FeatureViewTracker feature={FeatureKey.CUSTOMERS} section="detail" />
      <CustomerDetailScreen />
    </>
  );
}
