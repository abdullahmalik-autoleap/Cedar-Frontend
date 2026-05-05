import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

// ── Shimmer wrapper ─────────────────────────────────

interface AppShimmerProps {
  children: ReactNode;
  className?: string;
}

export const AppShimmer = ({ children, className }: AppShimmerProps) => {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {children}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)",
          animation: "shimmer 1.4s infinite",
        }}
      />
    </div>
  );
};

// ── Primitive shapes ────────────────────────────────

interface ShimmerBoxProps {
  width: number | string;
  height: number | string;
  borderRadius?: number;
  className?: string;
}

export const ShimmerBox = ({
  width,
  height,
  borderRadius = 8,
  className,
}: ShimmerBoxProps) => {
  return (
    <div
      className={cn("bg-slate-100", className)}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
        borderRadius: `${borderRadius}px`,
      }}
    />
  );
};

interface ShimmerCircleProps {
  diameter: number;
  className?: string;
}

export const ShimmerCircle = ({ diameter, className }: ShimmerCircleProps) => {
  return (
    <div
      className={cn("rounded-full bg-slate-100", className)}
      style={{ width: `${diameter}px`, height: `${diameter}px` }}
    />
  );
};

// ── Skeleton card container ─────────────────────────

interface SkeletonCardProps {
  children: ReactNode;
  className?: string;
}

export const SkeletonCard = ({ children, className }: SkeletonCardProps) => {
  return (
    <div
      className={cn(
        "rounded-lg border border-slate-200 bg-white p-4 shadow-sm",
        className,
      )}
    >
      <AppShimmer>{children}</AppShimmer>
    </div>
  );
};
