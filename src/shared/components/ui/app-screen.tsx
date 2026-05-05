import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

interface AppScreenProps {
  header?: ReactNode;
  body: ReactNode;
  bottomBar?: ReactNode;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppScreen = ({
  header,
  body,
  bottomBar,
  className,
}: AppScreenProps) => {
  return (
    <div className={cn("flex min-h-screen flex-col bg-slate-50", className)}>
      {header}
      <div className="flex flex-1 flex-col px-3 sm:px-4 md:px-5">
        {body}
      </div>
      {bottomBar}
    </div>
  );
};
