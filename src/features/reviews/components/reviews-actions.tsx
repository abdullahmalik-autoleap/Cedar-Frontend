"use client";

import { Plus, RefreshCw, Settings } from "lucide-react";

import { Button } from "@/shared/components/ui/button";

// ── Types ────────────────────────────────────────────

interface ReviewsActionsProps {
  onOpenSettings: () => void;
  onSyncGoogle: () => void;
  onSendRequest: () => void;
  syncPending: boolean;
  settingsLabel: string;
  syncLabel: string;
  sendRequestLabel: string;
  syncAriaBusy?: boolean;
}

// ── Component ────────────────────────────────────────

export const ReviewsActions = ({
  onOpenSettings,
  onSyncGoogle,
  onSendRequest,
  syncPending,
  settingsLabel,
  syncLabel,
  sendRequestLabel,
  syncAriaBusy,
}: ReviewsActionsProps) => {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="white"
        size="sm"
        onClick={onOpenSettings}
        className="gap-1.5"
      >
        <Settings className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
        {settingsLabel}
      </Button>
      <Button
        type="button"
        variant="white"
        size="sm"
        onClick={onSyncGoogle}
        disabled={syncPending}
        aria-busy={syncAriaBusy ?? syncPending}
        className="gap-1.5"
      >
        <RefreshCw
          className={`h-3.5 w-3.5 shrink-0 ${syncPending ? "animate-spin" : ""}`}
          strokeWidth={1.5}
          aria-hidden
        />
        {syncLabel}
      </Button>
      <Button
        type="button"
        variant="primary"
        size="sm"
        force3d
        onClick={onSendRequest}
        className="gap-1.5"
      >
        <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
        {sendRequestLabel}
      </Button>
    </div>
  );
};
