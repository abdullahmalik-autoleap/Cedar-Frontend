"use client"; // Client: global flyout open state for technician repair guide

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  RepairGuideTab as RepairGuideTabValues,
  type RepairGuideOpenContext,
  type RepairGuideTab,
} from "../types";

const RepairGuideFlyout = dynamic(() =>
  import("./repair-guide-flyout").then((m) => ({ default: m.RepairGuideFlyout }))
);

// ── Types ────────────────────────────────────────────

interface RepairGuideLauncher {
  openRepairGuide: (
    context: RepairGuideOpenContext,
    options?: { tab?: RepairGuideTab }
  ) => void;
  closeRepairGuide: () => void;
}

const RepairGuideLauncherContext = createContext<RepairGuideLauncher | null>(
  null
);

// ── Provider ─────────────────────────────────────────

interface RepairGuideProviderProps {
  children: ReactNode;
}

export function RepairGuideProvider({ children }: RepairGuideProviderProps) {
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState<RepairGuideOpenContext | null>(null);
  const [initialTab, setInitialTab] = useState<RepairGuideTab>(
    RepairGuideTabValues.OVERVIEW
  );

  const openRepairGuide = useCallback(
    (context: RepairGuideOpenContext, options?: { tab?: RepairGuideTab }) => {
      setCtx(context);
      setInitialTab(options?.tab ?? RepairGuideTabValues.OVERVIEW);
      setOpen(true);
    },
    []
  );

  const closeRepairGuide = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(
    () => ({ openRepairGuide, closeRepairGuide }),
    [openRepairGuide, closeRepairGuide]
  );

  return (
    <RepairGuideLauncherContext.Provider value={value}>
      {children}
      {open && ctx ? (
        <RepairGuideFlyout
          context={ctx}
          initialTab={initialTab}
          onClose={closeRepairGuide}
        />
      ) : null}
    </RepairGuideLauncherContext.Provider>
  );
}

export function useRepairGuideLauncher(): RepairGuideLauncher {
  const v = useContext(RepairGuideLauncherContext);
  if (!v) {
    throw new Error("useRepairGuideLauncher must be used within RepairGuideProvider");
  }
  return v;
}
