"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

interface CreateRepairOrderHeaderProps {
  backHref: string;
}

export function CreateRepairOrderHeader({ backHref }: CreateRepairOrderHeaderProps) {
  const t = useTranslations("repairOrders.create");

  return (
    <header className="flex shrink-0 items-start justify-between gap-4 border-b border-stone-200 bg-white/80 px-4 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80 md:px-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-zinc-50">{t("title")}</h1>
      </div>
      <Link
        href={backHref}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-500 ring-1 ring-stone-200 transition-colors hover:bg-stone-50 hover:text-stone-800 dark:text-zinc-400 dark:ring-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        aria-label={t("closeLabel")}
      >
        <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
      </Link>
    </header>
  );
}
