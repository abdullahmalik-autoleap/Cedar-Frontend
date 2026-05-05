import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

export const AppInfoChipType = {
  SIMPLE: "simple",
  INFO: "info",
  ERROR: "error",
  WARNING: "warning",
} as const;
export type AppInfoChipType = (typeof AppInfoChipType)[keyof typeof AppInfoChipType];

interface AppInfoChipProps {
  label: string;
  type: AppInfoChipType;
  showDot?: boolean;
  expand?: boolean;
  className?: string;
}

// ── Color mapping ────────────────────────────────────

const CHIP_COLORS: Record<AppInfoChipType, { bg: string; border: string; text: string; dot: string }> = {
  simple:  { bg: "bg-slate-50",   border: "border-slate-200",  text: "text-slate-700",  dot: "bg-slate-700" },
  info:    { bg: "bg-blue-50",    border: "border-blue-700",   text: "text-blue-700",   dot: "bg-blue-700" },
  error:   { bg: "bg-red-50",     border: "border-red-700",    text: "text-red-700",    dot: "bg-red-700" },
  warning: { bg: "bg-amber-50",   border: "border-amber-600",  text: "text-amber-600",  dot: "bg-amber-600" },
};

// ── Component ────────────────────────────────────────

export const AppInfoChip = ({
  label,
  type,
  showDot = false,
  expand = false,
  className,
}: AppInfoChipProps) => {
  const c = CHIP_COLORS[type];

  return (
    <span
      className={cn(
        "inline-flex min-w-[35px] items-center rounded-full border p-2",
        c.bg,
        c.border,
        expand && "w-full",
        className,
      )}
    >
      {showDot && (
        <span className={cn("mr-1 h-1.5 w-1.5 shrink-0 rounded-full", c.dot)} />
      )}
      <span className={cn(textStyle.captionMedium, c.text, "truncate")}>{label}</span>
    </span>
  );
};
