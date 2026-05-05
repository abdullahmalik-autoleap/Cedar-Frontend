"use client"; // Client: uses route params + search params for inspection

import { use } from "react";
import { useSearchParams } from "next/navigation";

import { InspectionForm } from "@/features/technician";

export default function TechInspectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const inspectionId = searchParams.get("inspectionId") ?? "";
  const vehicleId = searchParams.get("vehicleId") ?? undefined;
  const returnTo = searchParams.get("returnTo") ?? undefined;

  if (!inspectionId) {
    return (
      <div className="p-4 text-center text-sm text-slate-400">
        No inspection ID provided.
      </div>
    );
  }

  return (
    <InspectionForm
      inspectionId={inspectionId}
      estimateId={id}
      vehicleId={vehicleId}
      returnTo={returnTo}
    />
  );
}
