"use client"; // Client: used inside client service detail page

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface SectionCardProps {
  headerLabel: string;
  children: React.ReactNode;
}

// ── Component ────────────────────────────────────────

export const SectionCard = ({ headerLabel, children }: SectionCardProps) => {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50 px-4 pt-4 pb-2">
        <p className={cn(textStyle.captionMedium, "truncate text-slate-700")}>
          {headerLabel}
        </p>
      </div>
      {children}
    </div>
  );
};
