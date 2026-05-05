"use client"; // Client: page uses client component JobList

import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import { JobList } from "@/features/technician";

export default function TechJobsPage() {
  const t = useTranslations("techJobs");

  return (
    <div data-testid="tech-jobs-screen">
      <div className="bg-white px-4 py-3">
        <h1 className={cn(textStyle.h2, "text-slate-900")}>
          {t("title")}
        </h1>
      </div>
      <JobList />
    </div>
  );
}
