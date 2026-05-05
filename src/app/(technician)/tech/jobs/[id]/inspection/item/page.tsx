"use client"; // Client: route page using search params for item detail

import { use } from "react";
import { useSearchParams } from "next/navigation";

import { InspectionItemDetail } from "@/features/technician/inspections/components/inspection-item-detail";

export default function InspectionItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const inspectionId = searchParams.get("inspectionId") ?? "";
  const categoryIndex = Number(searchParams.get("categoryIndex") ?? "0");
  const itemIndex = Number(searchParams.get("itemIndex") ?? "0");
  const initialColor = searchParams.get("color");

  if (!inspectionId) {
    return (
      <div className="p-4 text-center text-sm text-slate-400">
        No inspection ID provided.
      </div>
    );
  }

  return (
    <InspectionItemDetail
      estimateId={id}
      inspectionId={inspectionId}
      categoryIndex={categoryIndex}
      itemIndex={itemIndex}
      initialColor={initialColor != null ? Number(initialColor) : undefined}
    />
  );
}
