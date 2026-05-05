"use client";

import type { ReactNode } from "react";

import { Button } from "@/shared/components/ui/button";

interface SectionStateProps {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  loadingLabel: string;
  retryLabel: string;
  children: ReactNode;
}

export const SectionState = ({
  loading,
  error,
  onRetry,
  loadingLabel,
  retryLabel,
  children,
}: SectionStateProps) => {
  if (loading) {
    return <div className="p-6 font-sans text-sm text-gray-600 dark:text-gray-400">{loadingLabel}</div>;
  }

  if (error) {
    return (
      <div className="min-h-0 flex-1 bg-slate-50 p-6 font-sans dark:bg-gray-950">
        <div className="mx-auto max-w-[1600px] rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{error}</p>
          {onRetry ? (
            <Button type="button" variant="primary" size="sm" className="mt-2" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return children;
};
