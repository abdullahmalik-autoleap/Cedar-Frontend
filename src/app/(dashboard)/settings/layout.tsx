import type { ReactNode } from "react";

import { SettingsSecondaryNav } from "@/features/settings";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 bg-slate-50 dark:bg-gray-950" data-testid="settings-layout">
      <SettingsSecondaryNav />
      <div className="min-w-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
        {children}
      </div>
    </div>
  );
}
