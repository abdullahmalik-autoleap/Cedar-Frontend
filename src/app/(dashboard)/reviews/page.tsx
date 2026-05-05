import { ReviewsScreen } from "@/features/reviews";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";

export default function ReviewsPage() {
  return (
    <>
      <FeatureViewTracker feature={FeatureKey.REVIEWS} />
      <ReviewsScreen />
    </>
  );
}
