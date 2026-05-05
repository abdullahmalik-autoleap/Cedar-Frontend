"use client"; // Client: uses route params + search params for tire storage store

import { use } from "react";
import { useSearchParams } from "next/navigation";

import { TireStorageStoreForm } from "@/features/technician";

export default function TireStorageStorePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const itemId = searchParams.get("itemId") ?? "";
  const serviceId = searchParams.get("serviceId") ?? undefined;
  const inspectionId = searchParams.get("inspectionId") ?? undefined;
  const vehicleId = searchParams.get("vehicleId") ?? undefined;

  if (!itemId) {
    return (
      <div className="p-4 text-center text-sm text-slate-400">
        No item ID provided.
      </div>
    );
  }

  return (
    <TireStorageStoreForm
      itemId={itemId}
      estimateId={id}
      serviceId={serviceId}
      inspectionId={inspectionId}
      vehicleId={vehicleId}
    />
  );
}
