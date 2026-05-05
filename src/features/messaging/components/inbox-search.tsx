"use client"; // Client: controlled input for conversation search

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

interface InboxSearchProps {
  onChange: (value: string) => void;
  value: string;
}

export const InboxSearch = ({ onChange, value }: InboxSearchProps) => {
  const t = useTranslations("messaging");

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 dark:text-slate-400"
        strokeWidth={1.5}
      />
      <input
        aria-label={t("searchConversationsAria")}
        className={cn(
          "h-8 w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-500",
          "focus:border-teal-700 focus:outline-none focus:ring-0",
          "dark:border-navy-600 dark:bg-navy-700 dark:text-slate-100 dark:placeholder:text-slate-400"
        )}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("searchConversationsPlaceholder")}
        type="text"
        value={value}
      />
    </div>
  );
};
