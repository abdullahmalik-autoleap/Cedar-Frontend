"use client";

import { Car } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";


// ── Types ────────────────────────────────────────────

interface AppVehicleCardProps {
  modelName: string;
  year: string;
  make: string;
  plateNumber: string;
  imageUrl?: string | null;
  onVehicleDetails?: () => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppVehicleCard = ({
  modelName,
  year,
  make,
  plateNumber,
  imageUrl,
  onVehicleDetails,
  className,
}: AppVehicleCardProps) => {
  const t = useTranslations("techJobDetail");

  return (
    <div
      className={cn(
        "flex gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm",
        className,
      )}
    >
      <VehicleImage url={imageUrl} />

      <div className="flex min-w-0 flex-1 flex-col">
        <span className={cn(textStyle.h4, "truncate text-slate-900")}>
          {modelName}
        </span>
        {hasSubtitle(modelName, year, make) && (
          <span className={cn(textStyle.label, "truncate text-slate-700")}>
            {year} &bull; {make}
          </span>
        )}
        <span className={cn(textStyle.caption, "truncate text-slate-500")}>
          Plate: {plateNumber || "—"}
        </span>
        {onVehicleDetails && (
          <button
            type="button"
            onClick={onVehicleDetails}
            className={cn(textStyle.body, "mt-2 cursor-pointer text-left text-slate-700 active:text-slate-900")}
          >
            {t("viewVehicleInfo")}
          </button>
        )}
      </div>
    </div>
  );
};

// ── Vehicle image with fallback ─────────────────────

function VehicleImage({ url }: { url?: string | null }) {
  const [hasError, setHasError] = useState(false);

  if (url && !hasError) {
    return (
      <div className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-lg">
        <Image
          src={url}
          alt="Vehicle"
          fill
          className="object-cover"
          onError={() => setHasError(true)}
          sizes="120px"
        />
      </div>
    );
  }

  return (
    <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100">
      <Car className="h-11 w-11 text-slate-400" />
    </div>
  );
}

// Only show "year · make" subtitle when the model name doesn't already contain both
function hasSubtitle(modelName: string, year: string, make: string): boolean {
  if (!year && !make) return false;
  const nameLower = modelName.toLowerCase();
  const yearInName = year && nameLower.includes(year);
  const makeInName = make && nameLower.includes(make.toLowerCase());
  return !(yearInName && makeInName);
}
