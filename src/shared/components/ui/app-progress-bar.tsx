import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

interface AppProgressBarProps {
  totalSteps: number;
  completedSteps: number;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppProgressBar = ({
  totalSteps,
  completedSteps,
  className,
}: AppProgressBarProps) => {
  return (
    <div className={cn("flex h-1 w-full gap-0.5 bg-white", className)}>
      {Array.from({ length: totalSteps }, (_, i) => (
        <div
          key={i}
          className={cn(
            "h-1 flex-1",
            i < completedSteps ? "bg-teal-700" : "bg-slate-300/20",
          )}
        />
      ))}
    </div>
  );
};
