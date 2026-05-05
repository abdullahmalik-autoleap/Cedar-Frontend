"use client";

import type { RepairOrderFinancialSnapshot } from "../lib/mock-types";

interface RoAuthorizationsSectionLabels {
  title: string;
  subtitle: string;
  statusAuthorized: string;
  statusPending: string;
  overallAuthorized: string;
  overallPending: string;
  serviceColumn: string;
  stateColumn: string;
  byColumn: string;
  atColumn: string;
  noServices: string;
  historyTitle: string;
  unknown: string;
}

interface RoAuthorizationsSectionProps {
  estimate: RepairOrderFinancialSnapshot | null;
  labels: RoAuthorizationsSectionLabels;
}

function formatDate(value: string | undefined): string {
  if (!value) return "—";
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return "—";
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export const RoAuthorizationsSection = ({ estimate, labels }: RoAuthorizationsSectionProps) => {
  const services = estimate?.services ?? [];
  const authHistory = estimate?.estimateAuthHistory ?? [];
  const isOverallAuthorized = estimate?.authorized === true;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{labels.title}</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{labels.subtitle}</p>
        </div>
        <span
          className={
            isOverallAuthorized
              ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
          }
        >
          {isOverallAuthorized ? labels.overallAuthorized : labels.overallPending}
        </span>
      </div>

      {services.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-zinc-400">{labels.noServices}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-100 dark:border-zinc-800">
          <table className="min-w-full divide-y divide-slate-100 text-sm dark:divide-zinc-800">
            <thead className="bg-slate-50 dark:bg-zinc-800/50">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                <th className="px-3 py-2 font-medium">{labels.serviceColumn}</th>
                <th className="px-3 py-2 font-medium">{labels.stateColumn}</th>
                <th className="px-3 py-2 font-medium">{labels.byColumn}</th>
                <th className="px-3 py-2 font-medium">{labels.atColumn}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {services.map((service) => {
                const latest = service.serviceAuthHistory?.[service.serviceAuthHistory.length - 1];
                const authorized = service.authorized === true;
                return (
                  <tr key={service._id ?? service.title}>
                    <td className="px-3 py-2 text-slate-800 dark:text-zinc-100">
                      {service.title?.trim() || labels.unknown}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          authorized
                            ? "rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                        }
                      >
                        {authorized ? labels.statusAuthorized : labels.statusPending}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-600 dark:text-zinc-300">
                      {latest?.authorizedBy?.trim() || "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600 dark:text-zinc-300">
                      {formatDate(latest?.authorizedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {authHistory.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
            {labels.historyTitle}
          </h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-zinc-300">
            {authHistory.map((entry, index) => (
              <li key={`${entry.authorizedAt ?? "auth"}-${index}`}>
                {(entry.authorizedBy?.trim() || labels.unknown) + " • " + formatDate(entry.authorizedAt)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
};
