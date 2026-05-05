"use client"; // Client: uses hooks for vehicle data + interactive tabs

import { useRef, useState } from "react";
import { Camera, Car, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { AppHeader } from "@/shared/components/ui/app-header";
import { AppPillTabs } from "@/shared/components/ui/app-pill-tabs";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import { useVehicleDetail } from "../hooks/use-vehicle-fluids";
import { useJobDetail } from "../../jobs/hooks/use-job-detail";
import type { VehicleDetail } from "../../types";

// ── Types ────────────────────────────────────────────

interface VehicleDetailPageProps {
  estimateId: string;
  vehicleId: string;
}

// ── Component ────────────────────────────────────────

export const VehicleDetailPage = ({
  estimateId,
  vehicleId,
}: VehicleDetailPageProps) => {
  const t = useTranslations("techVehicle");
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState(0);

  const { data: vehicle, isLoading } = useVehicleDetail(vehicleId || undefined);
  const { data: job } = useJobDetail(estimateId);
  const { employee } = useTechIdentity();

  const customerInfo = job?.customerInfo;
  const customerName = job?.customer?.displayName ?? job?.customer?.fullName ?? "";

  const role = employee?.role?.toLowerCase() ?? "tech";
  const canManageOwnership = role !== "tech";

  const vehicleImgUrl = job?.vehicle?.imgUrl ?? null;

  const imageUploadMutation = {
    mutate: (_file: File) => {},
    isPending: false,
  };

  const imageRemoveMutation = {
    mutate: () => {},
    isPending: false,
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <AppHeader
          title=""
          onBack={() => router.push(`/tech/jobs/${estimateId}`)}
        />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <AppHeader
          title=""
          onBack={() => router.push(`/tech/jobs/${estimateId}`)}
        />
        <div className="flex flex-1 items-center justify-center">
          <p className={cn(textStyle.bodyMedium, "text-slate-500")}>
            {t("noVehicleData")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AppHeader
        title={vehicle.name}
        onBack={() => router.push(`/tech/jobs/${estimateId}`)}
        showBottomBorder={false}
      />

      <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-4">
        <VehicleImageCard
          imageUrl={vehicleImgUrl}
          onImageSelected={(file) => imageUploadMutation.mutate(file)}
          onRemove={() => imageRemoveMutation.mutate()}
          isRemoving={imageRemoveMutation.isPending}
        />

        <div className="mt-6">
          <AppPillTabs
            tabs={[t("vehicleDetailsTab"), t("ownershipDetailsTab")]}
            selectedIndex={selectedTab}
            onTabChanged={setSelectedTab}
          />
        </div>

        <div className="mt-6">
          {selectedTab === 0 ? (
            <VehicleDetailsCard vehicle={vehicle} />
          ) : (
            <OwnershipDetailsCard
              ownerName={customerName}
              ownerEmail={customerInfo?.email}
              ownerPhone={customerInfo?.phone}
              canManageOwnership={canManageOwnership}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// ── Vehicle Image Card ──────────────────────────────

function VehicleImageCard({
  imageUrl,
  onImageSelected,
  onRemove,
  isRemoving,
}: {
  imageUrl: string | null;
  onImageSelected?: (file: File) => void;
  onRemove?: () => void;
  isRemoving?: boolean;
}) {
  const t = useTranslations("techVehicle");
  const [hasError, setHasError] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onImageSelected?.(file);
  };

  const handleRemove = () => {
    setPreview("");
    setHasError(false);
    onRemove?.();
  };

  // "" from handleRemove is non-nullish, so ?? won't fall through to imageUrl
  const displayUrl = preview ?? imageUrl;
  const hasImage = !!displayUrl && !hasError;

  return (
    <div className="relative h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white">
      {hasImage ? (
        <Image
          src={displayUrl}
          alt="Vehicle"
          fill
          className="object-cover"
          onError={() => setHasError(true)}
          sizes="(max-width: 640px) 100vw, 600px"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Car className="h-16 w-16 text-slate-400" />
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="absolute right-3 bottom-3 flex items-center gap-2">
        {hasImage && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={isRemoving}
            className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 shadow-sm backdrop-blur transition-colors hover:bg-white disabled:opacity-50"
          >
            {isRemoving ? (
              <Loader2 className="h-4 w-4 animate-spin text-red-600" />
            ) : (
              <Trash2 className="h-4 w-4 text-red-600" strokeWidth={1.5} />
            )}
            <span className={cn(textStyle.captionMedium, "text-red-600")}>
              {t("removePhoto")}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 shadow-sm backdrop-blur transition-colors hover:bg-white"
        >
          <Camera className="h-4 w-4 text-slate-700" strokeWidth={1.5} />
          <span className={cn(textStyle.captionMedium, "text-slate-700")}>
            {t("updatePhoto")}
          </span>
        </button>
      </div>
    </div>
  );
}

// ── Vehicle Details Tab ─────────────────────────────

function VehicleDetailsCard({ vehicle }: { vehicle: VehicleDetail }) {
  const t = useTranslations("techVehicle");

  const rows: Array<{ label: string; value: string }> = [
    { label: t("displayName"), value: vehicle.name },
    { label: t("year"), value: String(vehicle.year) },
    { label: t("manufacturer"), value: vehicle.make },
    { label: t("model"), value: vehicle.model },
  ];

  if (vehicle.trim) rows.push({ label: t("trim"), value: vehicle.trim });
  if (vehicle.VIN) rows.push({ label: t("vin"), value: vehicle.VIN });
  rows.push({ label: t("plate"), value: vehicle.licensePlateNo || "—" });
  if (vehicle.engine) rows.push({ label: t("engine"), value: vehicle.engine });

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <DetailRow key={row.label} label={row.label} value={row.value} />
        ))}
      </div>

      <div className="my-4 h-px bg-slate-100" />

      <AppButton
        text={t("editDetails")}
        buttonStyle="primary"
        buttonType="outlined"
        expand
        onPress={() => {}}
      />
    </div>
  );
}

// ── Ownership Details Tab ───────────────────────────

function OwnershipDetailsCard({
  ownerName,
  ownerEmail,
  ownerPhone,
  canManageOwnership = false,
}: {
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  canManageOwnership?: boolean;
}) {
  const t = useTranslations("techVehicle");

  const fields: Array<{ label: string; value: string }> = [];
  if (ownerName) fields.push({ label: t("name"), value: ownerName });
  if (ownerEmail) fields.push({ label: t("email"), value: ownerEmail });
  if (ownerPhone) fields.push({ label: t("phone"), value: ownerPhone });

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      {fields.length > 0 ? (
        <div className="flex flex-col gap-5">
          {fields.map((field) => (
            <OwnershipField key={field.label} label={field.label} value={field.value} />
          ))}
        </div>
      ) : (
        <p className={cn(textStyle.bodyMedium, "text-slate-500")}>
          {t("noVehicleData")}
        </p>
      )}

      {canManageOwnership && (
        <>
          <div className="my-4 h-px bg-slate-100" />

          <AppButton
            text={t("transferOwnership")}
            buttonStyle="primary"
            buttonType="outlined"
            expand
            onPress={() => {}}
          />
          <div className="mt-3">
            <AppButton
              text={t("editDetails")}
              buttonStyle="secondary"
              buttonType="ghost"
              expand
              onPress={() => {}}
            />
          </div>
        </>
      )}
    </div>
  );
}

// ── Detail Row (vehicle tab) — label fixed width | value flex ──

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start">
      <span className={cn(textStyle.bodyMedium, "w-[115px] shrink-0 text-slate-500")}>
        {label}
      </span>
      <span className={cn(textStyle.bodyMedium, "flex-1 truncate text-slate-900")}>
        {value}
      </span>
    </div>
  );
}

// ── Ownership Field (ownership tab) — stacked label + value ──

function OwnershipField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={cn(textStyle.captionMedium, "text-slate-700")}>
        {label}
      </span>
      <span className={cn(textStyle.body, "text-slate-900")}>
        {value}
      </span>
    </div>
  );
}
