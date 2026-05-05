"use client"; // Client: uses route params + search params for tire storage return

import { use } from "react";
import { useSearchParams } from "next/navigation";

import { TireStorageReturnView } from "@/features/technician";

export default function TireStorageReturnPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const itemId = searchParams.get("itemId") ?? "";

  if (!itemId) {
    return (
      <div className="p-4 text-center text-sm text-slate-400">
        No item ID provided.
      </div>
    );
  }

  return <TireStorageReturnView itemId={itemId} estimateId={id} />;
}
