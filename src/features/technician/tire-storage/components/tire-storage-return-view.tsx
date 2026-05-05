"use client"; // Client: interactive tire return view with mark-as-returned action

import { Loader2, Calendar, User, Car, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { AppButton } from "@/shared/components/ui/app-button";
import { AppHeader } from "@/shared/components/ui/app-header";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { useTireStorageItem } from "../hooks/use-tire-storage-item";
import { useTireStorageMutations } from "../hooks/use-tire-storage-mutations";

import { TireDetailCard } from "./tire-detail-card";

// ── Types ────────────────────────────────────────────

interface TireStorageReturnViewProps {
  itemId: string;
  estimateId: string;
}

// ── Component ────────────────────────────────────────

export const TireStorageReturnView = ({
  itemId,
  estimateId,
}: TireStorageReturnViewProps) => {
  const t = useTranslations("techTireStorage");
  const router = useRouter();

  const { data: item, isLoading } = useTireStorageItem(itemId);
  const { updateStatus } = useTireStorageMutations(itemId);

  const handleMarkReturned = async () => {
    if (!item) return;
    await updateStatus.mutateAsync({
      tireStorageId: item._id,
      orderId: estimateId,
      storageStatus: "return",
      inspectionId: item.orderInspectionId,
    });
    router.push(`/tech/jobs/${estimateId}`);
  };

  const handleBack = () => {
    router.push(`/tech/jobs/${estimateId}`);
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className={cn("p-4 text-center", textStyle.bodyMedium, "text-slate-400")}>
        Item not found.
      </div>
    );
  }

  const tires = item.tiresInfo ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header */}
      <div className="sticky top-0 z-10">
        <AppHeader title={t("returnTires")} onBack={handleBack} />
        <div className="border-b border-slate-200 bg-white px-4 pb-3">
          <p className={cn(textStyle.caption, "truncate text-slate-400")}>
            {item.title} — {item.customer?.displayName ?? item.customer?.fullName}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 p-4">
        {/* Summary card */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
          {item.customer && (
            <InfoRow
              icon={<User className="h-4 w-4" />}
              label={t("customerInfo")}
              value={item.customer.displayName || item.customer.fullName}
            />
          )}
          {item.vehicle && (
            <InfoRow
              icon={<Car className="h-4 w-4" />}
              label={t("vehicleInfo")}
              value={item.vehicle.name}
            />
          )}
          {item.storageRO && (
            <InfoRow
              icon={<FileText className="h-4 w-4" />}
              label={t("storageRO")}
              value={item.storageRO.code}
            />
          )}
          {item.dateOfStorage && (
            <InfoRow
              icon={<Calendar className="h-4 w-4" />}
              label={t("dateOfStorage")}
              value={new Date(item.dateOfStorage).toLocaleDateString()}
            />
          )}
        </div>

        {/* Tire details */}
        <div className="space-y-1">
          <h3 className={cn(textStyle.captionMedium, "px-1 uppercase tracking-wider text-slate-500")}>
            {t("tireInfo")} ({tires.length})
          </h3>
          {tires.length > 0 ? (
            <div className="space-y-3">
              {tires.map((tire, idx) => (
                <TireDetailCard
                  key={tire._id ?? tire.tireLabel ?? idx}
                  tire={tire}
                  index={idx}
                  isEditable={false}
                />
              ))}
            </div>
          ) : (
            <div className={cn(
              "rounded-lg border border-slate-200 bg-white p-4 text-center",
              textStyle.bodyMedium,
              "text-slate-400",
            )}>
              {t("noTiresFound")}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 border-t border-slate-200 bg-white p-4">
        <AppButton
          text={updateStatus.isPending ? t("saving") : t("markAsReturned")}
          onPress={updateStatus.isPending ? undefined : handleMarkReturned}
          buttonStyle="primary"
          buttonType="filled"
          expand
          leftIcon={
            updateStatus.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : undefined
          }
        />
      </div>
    </div>
  );
};

// ── Internal ─────────────────────────────────────────

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const InfoRow = ({ icon, label, value }: InfoRowProps) => (
  <div className="flex items-center gap-3">
    <span className="text-slate-500">{icon}</span>
    <div className="min-w-0 flex-1">
      <span className={cn(textStyle.captionMedium, "text-slate-400")}>{label}</span>
      <p className={cn(textStyle.bodyMedium, "font-medium text-slate-900")}>{value}</p>
    </div>
  </div>
);
