"use client";

import { CircleDot, Plus, Search } from "lucide-react";

interface ServiceActionMenuLabels {
  serviceInlineSearchPlaceholder: string;
  serviceMenuSearchServices: string;
  serviceMenuBlankService: string;
  serviceMenuTireQuote: string;
}

interface ServiceActionMenuProps {
  disabled?: boolean;
  className?: string;
  labels: ServiceActionMenuLabels;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onSearchServices: () => void;
  onAddBlankService: () => void;
  onOpenTireQuote: () => void;
}

export const ServiceActionMenu = ({
  disabled = false,
  className,
  labels,
  searchQuery,
  onSearchQueryChange,
  onSearchServices,
  onAddBlankService,
  onOpenTireQuote,
}: ServiceActionMenuProps) => {
  return (
    <div className={`w-full rounded-xl border border-slate-300/95 bg-gradient-to-b from-slate-100 to-slate-200/85 p-2 shadow-xs dark:border-[#475569] dark:from-[#111827] dark:to-[#0a0e1a] dark:shadow-none ${className ?? ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex min-w-[14rem] flex-1 items-center gap-2 rounded-lg border border-slate-400/85 bg-white px-2.5 py-1.5 dark:border-[#334155] dark:bg-[#0a0e1a]">
          <Search className="h-4 w-4 text-slate-500 dark:text-slate-400" strokeWidth={1.5} />
          <input
            type="text"
            value={searchQuery}
            disabled={disabled}
            placeholder={labels.serviceInlineSearchPlaceholder}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              onSearchServices();
            }}
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={onSearchServices}
            className="inline-flex h-8 shrink-0 items-center rounded-full border border-slate-400/90 bg-gradient-to-b from-slate-100 to-slate-200/80 px-2.5 text-xs font-semibold text-slate-900 shadow-xs transition-colors hover:from-slate-200 hover:to-slate-200/90 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#475569] dark:from-[#1e293b] dark:to-[#1a2234] dark:text-slate-100 dark:hover:from-[#243044] dark:hover:to-[#1a2234]"
          >
            {labels.serviceMenuSearchServices}
          </button>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={onAddBlankService}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-400/85 bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#334155] dark:bg-[#0a0e1a] dark:text-slate-200 dark:hover:bg-[#1a2234]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{labels.serviceMenuBlankService}</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={onOpenTireQuote}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-400/85 bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#334155] dark:bg-[#0a0e1a] dark:text-slate-200 dark:hover:bg-[#1a2234]"
        >
          <CircleDot className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{labels.serviceMenuTireQuote}</span>
        </button>
      </div>
    </div>
  );
};
