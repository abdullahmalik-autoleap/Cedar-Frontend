import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

export const AppBadgeSize = {
  SMALL: "small",
  LARGE: "large",
} as const;
export type AppBadgeSize = (typeof AppBadgeSize)[keyof typeof AppBadgeSize];

interface AppBadgeProps {
  count: string;
  size?: AppBadgeSize;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppBadge = ({
  count,
  size = "small",
  className,
}: AppBadgeProps) => {
  const isSmall = size === "small";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-red-700 px-2 py-1 text-xs font-medium text-white",
        isSmall ? "min-h-5 min-w-5" : "min-h-6 min-w-6",
        className,
      )}
      style={{ lineHeight: 1 }}
    >
      {count}
    </span>
  );
};
