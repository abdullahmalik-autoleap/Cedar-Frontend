"use client";

import type { DeferredServiceRecord } from "../lib/mock-types";

import { DeferredServiceCard } from "./deferred-service-card";

interface DeferredServicesRailSectionLabels {
  title: string;
  loading: string;
  empty: string;
  fromRo: string;
  deferredAt: string;
  total: string;
  clickHint: string;
}

interface DeferredServicesRailSectionProps {
  services: DeferredServiceRecord[];
  isLoading: boolean;
  labels: DeferredServicesRailSectionLabels;
  onClickAdd?: (service: DeferredServiceRecord) => void;
}

export const DeferredServicesRailSection = ({
  services,
  isLoading,
  labels,
  onClickAdd,
}: DeferredServicesRailSectionProps) => {
  if (isLoading) {
    return (
      <div className="mb-5 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400 dark:text-zinc-500">
          {labels.title}
        </p>
        <p className="text-xs text-stone-500 dark:text-zinc-400">{labels.loading}</p>
        <div className="space-y-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={`deferred-service-skeleton-${index.toString()}`}
              className="h-16 animate-pulse rounded-lg border border-stone-200 bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800"
            />
          ))}
        </div>
      </div>
    );
  }

  if (services.length === 0) {
    return null;
  }

  return (
    <div className="mb-5 space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400 dark:text-zinc-500">
        {labels.title} ({services.length})
      </p>
      <div className="flex flex-col gap-2">
        {services.map((service) => (
          <DeferredServiceCard
            key={service._id}
            service={service}
            labels={{
              clickHint: labels.clickHint,
              deferredAt: labels.deferredAt,
              fromRo: labels.fromRo,
              total: labels.total,
            }}
            onClickAdd={onClickAdd}
          />
        ))}
      </div>
    </div>
  );
};
