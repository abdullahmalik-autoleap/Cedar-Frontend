"use client"; // Client: uses hooks for job data

import Link from "next/link";
import { ChevronRight, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";

import { useActiveServiceTimer } from "../../clock/hooks/use-clock-status";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import { useTechJobs } from "../hooks/use-tech-jobs";
import { getEffectiveTechStatus } from "../lib/effective-tech-status";
import { JobCard } from "./job-card";

// ── Component ────────────────────────────────────────

export const TechJobsSnapshot = () => {
  const t = useTranslations("techHome");
  const { techId } = useTechIdentity();
  const { data: activeTimer } = useActiveServiceTimer();
  const { data: jobsData, isLoading } = useTechJobs("assigned", 1, 50);

  const activeEstimateId =
    activeTimer?.timeLogs?.find((l) => l.isInProgress)?.orderId ?? null;

  const allJobs = (jobsData?.records ?? []).filter(
    (job) => job._id !== activeEstimateId,
  );

  const pausedJobs = allJobs.filter((job) =>
    job.services.some((s) => getEffectiveTechStatus(s, techId) === "pause"),
  );

  const queuedJobs = allJobs.filter(
    (job) =>
      !job.services.some(
        (s) => getEffectiveTechStatus(s, techId) === "pause",
      ),
  );

  // Paused first (highest priority to resume), then queued
  const orderedJobs = [...pausedJobs, ...queuedJobs];

  if (isLoading) return null;
  if (orderedJobs.length === 0) return null;

  const preview = orderedJobs.slice(0, 4);
  const totalCount = orderedJobs.length;

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wrench className="h-4 w-4 text-slate-700" strokeWidth={1.5} />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            {t("myQueue")}
          </h2>
          <span className="rounded-lg bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
            {totalCount}
          </span>
        </div>
        <Link
          href="/tech/jobs"
          className="flex items-center gap-0.5 text-xs font-medium text-teal-700 hover:brightness-90"
        >
          {t("viewAll")}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {preview.map((job) => {
          const isPaused = pausedJobs.some((p) => p._id === job._id);
          return <JobCard key={job._id} job={job} isPaused={isPaused} />;
        })}
      </div>
    </section>
  );
};
