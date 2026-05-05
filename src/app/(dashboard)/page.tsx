import { Suspense } from "react";

import { CommandCenterLoadingFallback, CommandCenterScreen } from "@/features/command-center";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";

export default function Home() {
  return (
    <Suspense fallback={<CommandCenterLoadingFallback />}>
      <FeatureViewTracker feature={FeatureKey.COMMAND_CENTER} />
      <CommandCenterScreen />
    </Suspense>
  );
}
