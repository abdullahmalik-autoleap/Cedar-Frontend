"use client";

import { FeatureKey, useTrackFeatureView } from "@/shared/lib/analytics";
import { useLocation } from "@/shared/providers/location-provider";

interface FeatureViewTrackerProps {
  feature: FeatureKey;
  reportKey?: string;
  section?: string;
}

export const FeatureViewTracker = ({ feature, reportKey, section }: FeatureViewTrackerProps) => {
  const { selectedCompanyId, selectedShopId } = useLocation();

  useTrackFeatureView(feature, {
    companyId: selectedCompanyId,
    reportKey,
    section,
    shopId: selectedShopId,
  });

  return null;
};
