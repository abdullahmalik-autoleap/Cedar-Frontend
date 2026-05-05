"use client"; // Client: uses useState for tab selection + pagination + workflow filter

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { AppHeaderTabs } from "@/shared/components/ui/app-header-tabs";
import { AppSelectionChip } from "@/shared/components/ui/app-selection-chip";
import { AppShimmer, ShimmerBox, SkeletonCard } from "@/shared/components/ui/app-shimmer";
import { useReferenceData } from "@/shared/hooks/use-reference-data";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { useLocation } from "@/shared/providers/location-provider";

import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import { useTechJobs } from "../hooks/use-tech-jobs";
import { getEffectiveTechStatus } from "../lib/effective-tech-status";

import { JobCard } from "./job-card";

// ── Component ────────────────────────────────────────

const ALL_FILTER = "__all__";

export const JobList = () => {
  const t = useTranslations("techJobs");
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const { workflows } = useReferenceData(selectedCompanyId, selectedShopId, locationLoading);
  const { techId } = useTechIdentity();

  const [tab, setTab] = useState<"assigned" | "completed">("assigned");
  const [page, setPage] = useState(1);
  const [workflowFilter, setWorkflowFilter] = useState(ALL_FILTER);
  const limit = 20;

  const { data, isLoading, isError, refetch } = useTechJobs(tab, page, limit);
  const rawJobs = data?.records ?? [];
  const total = data?.metaData?.totalRecords ?? rawJobs.length;
  const hasNext = page * limit < total;

  const jobs = useMemo(() => {
    if (tab !== "assigned" || !techId) return rawJobs;
    return rawJobs.filter((job) =>
      job.services.some((s) => {
        if (s.tech?.techId !== techId) return false;
        const es = getEffectiveTechStatus(s, techId);
        return es !== "completed" && es !== "complete";
      }),
    );
  }, [rawJobs, tab, techId]);

  const presentStatusIds = useMemo(() => {
    const ids = new Set<string>();
    for (const job of jobs) {
      const sid = job.workFlowStatus?.statusId;
      if (sid) ids.add(sid);
    }
    return ids;
  }, [jobs]);

  const relevantWorkflows = useMemo(
    () =>
      [...workflows]
        .filter((col) => presentStatusIds.has(col._id))
        .sort((a, b) => a.order - b.order),
    [workflows, presentStatusIds],
  );

  const filteredJobs = useMemo(() => {
    if (workflowFilter === ALL_FILTER) return jobs;
    return jobs.filter((j) => j.workFlowStatus?.statusId === workflowFilter);
  }, [jobs, workflowFilter]);

  const handleTabChange = (i: number) => {
    setTab(i === 0 ? "assigned" : "completed");
    setPage(1);
    setWorkflowFilter(ALL_FILTER);
  };

  return (
    <div className="flex flex-col">
      <AppHeaderTabs
        tabs={[t("assigned"), t("completed")]}
        selectedIndex={tab === "assigned" ? 0 : 1}
        onTabChanged={handleTabChange}
      />

      {/* Workflow status filter chips — only statuses present in current jobs, kanban order */}
      {relevantWorkflows.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-4 pt-3 pb-1">
          <AppSelectionChip
            label={t("allStatuses")}
            selected={workflowFilter === ALL_FILTER}
            onTap={() => setWorkflowFilter(ALL_FILTER)}
          />
          {relevantWorkflows.map((col) => (
            <AppSelectionChip
              key={col._id}
              label={col.name}
              selected={workflowFilter === col._id}
              onTap={() => setWorkflowFilter(col._id)}
            />
          ))}
        </div>
      )}

      <div className="flex-1 p-4">
        {isLoading && <JobListSkeleton />}

        {isError && (
          <div className="py-8 text-center">
            <p className={cn(textStyle.bodyMedium, "text-slate-700")}>
              {t("loadError")}
            </p>
            <button
              onClick={() => refetch()}
              className={cn(
                textStyle.label,
                "mt-2 cursor-pointer text-teal-700 hover:brightness-90",
              )}
            >
              {t("retry")}
            </button>
          </div>
        )}

        {!isLoading && !isError && filteredJobs.length === 0 && (
          <p className={cn("py-8 text-center", textStyle.bodyMedium, "text-slate-400")}>
            {workflowFilter !== ALL_FILTER ? t("noJobsInFilter") : t("noJobs")}
          </p>
        )}

        {!isLoading && filteredJobs.length > 0 && (
          <div className="flex flex-col gap-3">
            {filteredJobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}

        {total > limit && (
          <div className="mt-4 flex items-center justify-between">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={cn(
                textStyle.bodyMedium,
                "cursor-pointer rounded-lg px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40",
              )}
            >
              {t("previous")}
            </button>
            <span className={cn(textStyle.captionMedium, "text-slate-500")}>
              {t("pageInfo", {
                start: (page - 1) * limit + 1,
                end: Math.min(page * limit, total),
                total,
              })}
            </span>
            <button
              disabled={!hasNext}
              onClick={() => setPage((p) => p + 1)}
              className={cn(
                textStyle.bodyMedium,
                "cursor-pointer rounded-lg px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40",
              )}
            >
              {t("next")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Skeleton loader ─────────────────────────────────

function JobListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <SkeletonCard key={i}>
          <div className="flex items-start gap-2">
            <div className="flex flex-1 flex-col gap-1.5">
              <ShimmerBox width={170} height={18} />
              <ShimmerBox width={150} height={14} />
              <ShimmerBox width={110} height={12} />
            </div>
            <ShimmerBox width={50} height={24} borderRadius={6} />
          </div>
          <div className="mt-5 flex gap-4">
            <ShimmerBox width="100%" height={44} borderRadius={9999} />
            <ShimmerBox width="100%" height={44} borderRadius={9999} />
          </div>
        </SkeletonCard>
      ))}
    </div>
  );
}
