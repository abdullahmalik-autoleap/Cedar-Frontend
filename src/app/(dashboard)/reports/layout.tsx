"use client";

import type { ReactNode } from "react";

import { ReportsShell } from "@/features/reports";

export default function ReportsLayout({ children }: { children: ReactNode }) {
  return <ReportsShell>{children}</ReportsShell>;
}
