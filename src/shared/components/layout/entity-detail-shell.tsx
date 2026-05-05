"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EntityStatBar, type EntityStatItem } from "./entity-stat-bar";
import { EntityTabBar, type EntityTabItem } from "./entity-tab-bar";

export type { EntityStatItem, EntityTabItem };

interface EntityDetailShellProps {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string | null;
  statusBadge?: React.ReactNode;
  stats: EntityStatItem[];
  tabs: EntityTabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
  /** Optional banner below header (errors, etc.) */
  banner?: React.ReactNode;
}

export function EntityDetailShell({
  backHref,
  backLabel,
  title,
  subtitle,
  statusBadge,
  stats,
  tabs,
  activeTab,
  onTabChange,
  children,
  banner,
}: EntityDetailShellProps) {
  return (
    <div className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-gray-950">
      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4">
          <Link
            href={backHref}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            {backLabel}
          </Link>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
                {statusBadge}
              </div>
              {subtitle ? (
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
              ) : null}
            </div>
          </div>
        </header>

        {banner}

        <div className="mb-4">
          <EntityStatBar stats={stats} />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="border-b border-gray-100 px-2 pt-2 dark:border-gray-800">
            <EntityTabBar tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />
          </div>
          <div className="p-4 md:p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
