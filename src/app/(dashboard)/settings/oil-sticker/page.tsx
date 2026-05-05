import { OilStickerSettingsScreen } from "@/features/printing/components/oil-sticker-settings-screen";
import { FeatureViewTracker } from "@/shared/components/layout/feature-view-tracker";
import { FeatureKey } from "@/shared/lib/analytics";

export default function OilStickerSettingsPage() {
  return (
    <>
      <FeatureViewTracker feature={FeatureKey.SETTINGS} section="oil_sticker" />
      <FeatureViewTracker feature={FeatureKey.PRINTING} section="oil_sticker" />
      <OilStickerSettingsScreen />
    </>
  );
}
