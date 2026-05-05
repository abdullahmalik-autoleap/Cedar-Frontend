"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowLeftRight,
  ArrowRightLeft,
  Award,
  BadgeCheck,
  BadgePercent,
  Ban,
  BarChart3,
  Boxes,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  CalendarRange,
  Clock,
  Clock4,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Crown,
  Download,
  FileClock,
  FileOutput,
  FilePen,
  FileText,
  GroupIcon,
  Landmark,
  LayoutDashboard,
  LineChart,
  ListChecks,
  ListOrdered,
  Lock,
  PackageSearch,
  PackageX,
  Pause,
  Percent,
  Receipt,
  ScrollText,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  SunMoon,
  Tag,
  TrendingUp,
  Truck,
  UserCheck,
  UserCircle,
  Users,
  Wrench,
  X,
  FileBarChart,
  CircleDollarSign,
} from "lucide-react";

import { cn } from "@/shared/lib/cn";

import {
  REPORT_GROUP_META,
  REPORTS_CATALOG,
  type ReportEntry,
  type ReportGroup,
} from "../lib/reports-static-catalog";
import { useReportsPinned } from "../hooks/use-reports-pinned";
import { useReportsRecent } from "../hooks/use-reports-recent";
import { getReportByPath } from "../lib/reports-static-catalog";

// ── Icon resolver ──────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, React.ElementType> = {
  Activity,
  ArrowLeftRight,
  ArrowRightLeft,
  Award,
  BadgeCheck,
  BadgePercent,
  Ban,
  BarChart3,
  Boxes,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  CalendarRange,
  Clock,
  Clock4,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Crown,
  Download,
  FileClock,
  FileOutput,
  FilePen,
  FileText,
  GroupIcon,
  Landmark,
  LayoutDashboard,
  LineChart,
  ListChecks,
  ListOrdered,
  PackageSearch,
  PackageX,
  Pause,
  Percent,
  Receipt,
  ScrollText,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  SunMoon,
  Tag,
  TrendingUp,
  Truck,
  TruckIcon: Truck,
  UserCheck,
  UserCircle,
  Users,
  Wrench,
  FileBarChart,
  CircleDollarSign,
};

function ReportIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? FileText;
  return <Icon className={cn("h-4 w-4 shrink-0", className)} strokeWidth={1.5} />;
}

// ── Fuzzy match helper ─────────────────────────────────────────────────────────

function matchesQuery(entry: ReportEntry, q: string): boolean {
  if (!q) return true;
  const haystack = `${entry.name} ${entry.description} ${entry.group}`.toLowerCase();
  return haystack.includes(q.toLowerCase());
}

// ── Types ──────────────────────────────────────────────────────────────────────

interface ReportsCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PaletteSection {
  label: string;
  entries: ReportEntry[];
}

// ── Component ──────────────────────────────────────────────────────────────────

export function ReportsCommandPalette({ open, onOpenChange }: ReportsCommandPaletteProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pinned, isPinned, toggle } = useReportsPinned();
  const { recent, track } = useReportsRecent();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const queryStr = searchParams.toString();
  const withQuery = (path: string) => (queryStr ? `${path}?${queryStr}` : path);

  // Reset on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  // Escape to close
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  // Build sections
  const sections = useMemo<PaletteSection[]>(() => {
    const q = query.trim();

    if (!q) {
      const recentEntries = recent
        .map((p) => getReportByPath(p))
        .filter((e): e is ReportEntry => e != null);
      const pinnedEntries = pinned
        .map((p) => getReportByPath(p))
        .filter((e): e is ReportEntry => e != null);

      const result: PaletteSection[] = [];
      if (recentEntries.length) result.push({ label: "Recent", entries: recentEntries });
      if (pinnedEntries.length) result.push({ label: "Pinned", entries: pinnedEntries });

      for (const meta of REPORT_GROUP_META) {
        const entries = REPORTS_CATALOG.filter((r) => r.group === meta.group);
        if (entries.length) result.push({ label: meta.group, entries });
      }
      return result;
    }

    // Search mode — flat results grouped
    const matched = REPORTS_CATALOG.filter((r) => matchesQuery(r, q));
    const grouped = new Map<ReportGroup, ReportEntry[]>();
    for (const entry of matched) {
      if (!grouped.has(entry.group)) grouped.set(entry.group, []);
      grouped.get(entry.group)!.push(entry);
    }
    return Array.from(grouped.entries()).map(([label, entries]) => ({ label, entries }));
  }, [query, recent, pinned]);

  // Flat navigable list (non-locked only)
  const navigableItems = useMemo(
    () =>
      sections
        .flatMap((s) => s.entries)
        .filter((e) => !e.locked),
    [sections],
  );

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, navigableItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = navigableItems[activeIndex];
        if (item?.path) {
          track(item.path);
          router.push(withQuery(item.path));
          onOpenChange(false);
        }
      }
    },
    [navigableItems, activeIndex, router, track, onOpenChange, withQuery],
  );

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-palette-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  // Reset active index on query change
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function navigate(entry: ReportEntry) {
    if (!entry.path || entry.locked) return;
    track(entry.path);
    router.push(withQuery(entry.path));
    onOpenChange(false);
  }

  if (!open) return null;

  let flatIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 pt-[12vh] backdrop-blur-md dark:bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label="Search reports"
      onMouseDown={(e) => {
        // Close when clicking the backdrop (not the panel itself)
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        className="flex max-h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Search bar */}
        <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-800">
          <Search className="h-4 w-4 shrink-0 text-gray-400" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search all reports…"
            className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-100"
            aria-autocomplete="list"
          />
          <kbd className="hidden items-center rounded border border-gray-200 px-1.5 py-0.5 font-mono text-[10px] text-gray-400 dark:border-gray-700 dark:text-gray-500 sm:inline-flex">
            Esc
          </kbd>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300 sm:hidden"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Results */}
        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-3">
          {sections.length === 0 && (
            <p className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">
              No reports match &ldquo;{query}&rdquo;
            </p>
          )}

          {sections.map((section) => (
            <div key={section.label}>
              <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                {section.label}
              </p>
              <ul>
                {section.entries.map((entry) => {
                  const isLocked = Boolean(entry.locked);
                  const thisIdx = isLocked ? -1 : flatIdx;
                  if (!isLocked) flatIdx++;
                  const isActive = !isLocked && activeIndex === thisIdx;

                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        data-palette-idx={!isLocked ? thisIdx : undefined}
                        disabled={isLocked}
                        onClick={() => navigate(entry)}
                        onMouseEnter={() => !isLocked && setActiveIndex(thisIdx)}
                        title={
                          isLocked
                            ? "Available on a higher plan"
                            : undefined
                        }
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition",
                          isLocked
                            ? "cursor-not-allowed opacity-40"
                            : isActive
                              ? "bg-teal-50 dark:bg-teal-900/25"
                              : "hover:bg-gray-100 dark:hover:bg-gray-800",
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                            isActive
                              ? "bg-teal-100 text-teal-700 dark:bg-teal-800/50 dark:text-teal-300"
                              : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
                          )}
                        >
                          {isLocked ? (
                            <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                          ) : (
                            <ReportIcon name={entry.icon} className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate text-sm font-medium",
                              isActive
                                ? "text-teal-900 dark:text-teal-100"
                                : "text-gray-800 dark:text-gray-200",
                            )}
                          >
                            {entry.name}
                          </p>
                          <p className="truncate text-xs text-gray-400 dark:text-gray-500">
                            {entry.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (entry.path) toggle(entry.path);
                          }}
                          className="ml-auto shrink-0 rounded p-1 text-gray-400 hover:text-amber-500 dark:text-gray-500 dark:hover:text-amber-400"
                          aria-label={isPinned(entry.path ?? "") ? "Unpin" : "Pin"}
                          tabIndex={-1}
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            strokeWidth={1.5}
                            fill={entry.path && isPinned(entry.path) ? "currentColor" : "none"}
                          />
                        </button>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
