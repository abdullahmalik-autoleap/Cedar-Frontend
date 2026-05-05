"use client"; // Client: bulk-close action interaction

// ── Imports ──────────────────────────────────────────
import { ArchiveX } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/shared/components/ui/button";
import {
  ButtonStyleContext,
  FORCE_3D_BUTTON_STYLE,
} from "@/shared/providers/button-style-provider";

// ── Types ────────────────────────────────────────────

interface BulkSelectActionBarProps {
  isPending: boolean;
  onBulkClose: () => void;
  selectedCount: number;
}

// ── Component ────────────────────────────────────────

export const BulkSelectActionBar = ({
  isPending,
  onBulkClose,
  selectedCount,
}: BulkSelectActionBarProps) => {
  const t = useTranslations("messaging");

  return (
    <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-navy-600">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t("bulkSelectedCount", { count: selectedCount })}
      </p>
      <ButtonStyleContext.Provider value={FORCE_3D_BUTTON_STYLE}>
        <Button
          variant="secondary"
          size="sm"
          onClick={onBulkClose}
          disabled={selectedCount === 0}
          loading={isPending}
          leftIcon={<ArchiveX className="h-3.5 w-3.5" strokeWidth={1.5} />}
        >
          {t("bulkClose")}
        </Button>
      </ButtonStyleContext.Provider>
    </div>
  );
};
