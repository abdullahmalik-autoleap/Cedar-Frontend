import { TagManagementScreen } from "@/features/settings/components/tag-management-screen";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";

export default function SettingsTagsPage() {
  return (
    <>
      <FeatureViewTracker feature={FeatureKey.SETTINGS} section="tags" />
      <TagManagementScreen />
    </>
  );
}
