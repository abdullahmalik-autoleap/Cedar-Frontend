import { TechHomeScreen } from "@/features/technician";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";

export default function TechHomePage() {
  return (
    <>
      <FeatureViewTracker feature={FeatureKey.TECHNICIAN} section="home" />
      <TechHomeScreen />
    </>
  );
}
