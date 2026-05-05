"use client"; // Client: uses hooks for job data + active service

import { useTranslations } from "next-intl";

import { useActiveServiceTimer } from "../../clock/hooks/use-clock-status";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import { useTechJobs } from "../hooks/use-tech-jobs";
import { getEffectiveTechStatus } from "../lib/effective-tech-status";

import { PausedJobCard } from "./paused-job-card";

// ── Component ────────────────────────────────────────

export const PausedJobsSection = () => {
  const t = useTranslations("techHome");
  const { techId } = useTechIdentity();
  const { data: activeTimer } = useActiveServiceTimer();
  const { data: jobsData, isLoading } = useTechJobs("assigned", 1, 50);

  const activeLog = activeTimer?.timeLogs?.find((l) => l.isInProgress);
  const activeEstimateId = activeLog?.orderId ?? null;

  const pausedJobs = (jobsData?.records ?? []).filter((job) => {
    if (job._id === activeEstimateId) return false;
    return job.services.some((s) => getEffectiveTechStatus(s, techId) === "pause");
  });

  if (isLoading) {
    return (
      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-700">
          {t("resumeWhenReady")}
        </h2>
        <div className="flex justify-center py-6">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
        </div>
      </section>
    );
  }

  if (pausedJobs.length === 0) return null;

  return (
    <section>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-700">
        {t("resumeWhenReady")}
      </h2>
      <div className="flex flex-col gap-3">
        {pausedJobs.map((job) => (
          <PausedJobCard key={job._id} job={job} />
        ))}
      </div>
    </section>
  );
};
