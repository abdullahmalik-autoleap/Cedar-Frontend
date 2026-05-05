"use client"; // Client: uses route params

import { use } from "react";
import { useSearchParams } from "next/navigation";

import { VehicleDetailPage } from "@/features/technician";

export default function TechVehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const vehicleId = searchParams.get("vehicleId") ?? "";

  return <VehicleDetailPage estimateId={id} vehicleId={vehicleId} />;
}
