"use client";

import { AlertTriangle, CircleAlert, CircleCheckBig } from "lucide-react";
import Link from "next/link";

import { cn } from "@/shared/lib/cn";

type InsightSeverity = "info" | "warning" | "critical";

interface InsightAction {
  label: string;
  href: string;
}

interface InsightCardProps {
  severity: InsightSeverity;
  title: string;
  details?: string[];
  actions?: InsightAction[];
  className?: string;
}

const SEVERITY_STYLES: Record<InsightSeverity, string> = {
  info: "border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-100",
  warning:
    "border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100",
  critical: "border-red-200 bg-red-50/70 text-red-950 dark:border-red-900 dark:bg-red-950/30 dark:text-red-100",
};

export const InsightCard = ({ severity, title, details, actions, className }: InsightCardProps) => {
  return (
    <article className={cn("rounded-lg border px-4 py-3", SEVERITY_STYLES[severity], className)}>
      <div className="flex items-start gap-2.5">
        <SeverityIcon severity={severity} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{title}</p>

          {details?.length ? (
            <ul className="mt-1.5 space-y-1 text-xs">
              {details.slice(0, 3).map((detail) => (
                <li key={detail}>- {detail}</li>
              ))}
            </ul>
          ) : null}

          {actions?.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {actions.map((action) => (
                <Link
                  key={`${action.href}-${action.label}`}
                  href={action.href}
                  className="rounded-full border border-current/40 px-3 py-1 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  {action.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
};

function SeverityIcon({ severity }: { severity: InsightSeverity }) {
  if (severity === "critical") {
    return <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />;
  }
  if (severity === "warning") {
    return <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />;
  }
  return <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />;
}
