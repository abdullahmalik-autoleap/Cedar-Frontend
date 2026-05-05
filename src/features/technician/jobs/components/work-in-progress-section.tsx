"use client"; // Client: uses hooks for active service + job data

import { useActiveServiceTimer } from "../../clock/hooks/use-clock-status";
import { useTechJobs } from "../hooks/use-tech-jobs";

import { ActiveJobCard } from "./active-job-card";

// ── Component ────────────────────────────────────────

export const WorkInProgressSection = () => {
  const { data: activeTimer } = useActiveServiceTimer();
  const { data: jobsData } = useTechJobs("assigned", 1, 50);

  const activeLog = activeTimer?.timeLogs?.find((l) => l.isInProgress);
  const activeEstimateId = activeLog?.orderId ?? null;

  const activeJob = activeEstimateId
    ? jobsData?.records?.find((j) => j._id === activeEstimateId)
    : null;

  if (!activeJob || !activeTimer) return null;

  return (
    <section>
      <ActiveJobCard job={activeJob} activeTimer={activeTimer} />
    </section>
  );
};
