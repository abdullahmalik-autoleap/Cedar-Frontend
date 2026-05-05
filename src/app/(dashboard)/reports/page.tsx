"use client";

import { useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useReportsRecent } from "@/features/reports/hooks/use-reports-recent";

export default function ReportsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { track } = useReportsRecent();

  const handleNavigate = useCallback(
    (path: string) => {
      track(path);
    },
    [track],
  );

  useEffect(() => {
    handleNavigate("/reports/dashboard");
    const query = searchParams.toString();
    router.replace(query ? `/reports/dashboard?${query}` : "/reports/dashboard");
  }, [router, searchParams, handleNavigate]);

  return null;
}
