"use client"; // Client: uses usePathname + router for mode navigation

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";
import { useTranslations } from "next-intl";

// ── Component ────────────────────────────────────────

export function ModeSwitcher() {
  const pathname = usePathname();
  const t = useTranslations("techNav");
  const isTechMode = pathname.startsWith("/tech");

  const targetHref = isTechMode ? "/" : "/tech";
  const label = isTechMode ? t("switchToAdvisor") : t("switchToTech");

  return (
    <Link
      href={targetHref}
      data-sidebar-mode-switch=""
      className="sidebar-mode-switch flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
    >
      <ArrowLeftRight className="h-4 w-4 shrink-0" strokeWidth={1.5} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </Link>
  );
}
