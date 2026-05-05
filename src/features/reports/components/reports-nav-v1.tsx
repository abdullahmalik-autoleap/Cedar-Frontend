"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  Boxes,
  ChevronRight,
  LayoutDashboard,
  Percent,
  Receipt,
  Search,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

import { cn } from "@/shared/lib/cn";

import {
  REPORT_GROUP_META,
  REPORTS_CATALOG,
  type ReportEntry,
  type ReportGroup,
  getReportByPath,
} from "../lib/reports-static-catalog";
import { useReportsPinned } from "../hooks/use-reports-pinned";

// ── Group icon resolver ────────────────────────────────────────────────────────

const GROUP_ICONS: Record<ReportGroup, React.ElementType> = {
  Overview: LayoutDashboard,
  "Sales & Revenue": TrendingUp,
  "Invoicing & Payments": Receipt,
  "Taxes & Accounting": Percent,
  Inventory: Boxes,
  People: Users,
  "Service Quality": BadgeCheck,
};

// ── Constants ──────────────────────────────────────────────────────────────────

const ROW_HEIGHT_CLASS = "h-9";
/** Pixel offset where the parent icon's center lives — connector line aligns here */
const CONNECTOR_LEFT_PX = 24;

// ── Search highlight helper ────────────────────────────────────────────────────

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Renders `text` and wraps every case-insensitive occurrence of `query` with a
 * highlighted <mark>. Empty query renders the text as-is.
 */
function HighlightedText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;

  const re = new RegExp(`(${escapeRegex(q)})`, "ig");
  const parts = text.split(re);

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="rounded-sm bg-amber-100 px-0.5 font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

// ── Section label ──────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-1 pt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
      {children}
    </p>
  );
}

// ── Star button (used on leaf rows) ────────────────────────────────────────────

interface StarBtnProps {
  isPinned: boolean;
  onToggle: () => void;
  /** Always show even when not hovered (for already-pinned items) */
  alwaysVisible?: boolean;
}

function StarBtn({ isPinned, onToggle, alwaysVisible }: StarBtnProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      aria-label={isPinned ? "Unpin report" : "Pin report"}
      className={cn(
        "ml-auto shrink-0 rounded p-0.5 transition-opacity",
        alwaysVisible || isPinned
          ? "opacity-100"
          : "opacity-0 group-hover/row:opacity-100",
        isPinned
          ? "text-amber-500"
          : "text-slate-400 hover:text-amber-500 dark:text-slate-500",
      )}
    >
      <Star
        className="h-3.5 w-3.5"
        strokeWidth={1.5}
        fill={isPinned ? "currentColor" : "none"}
      />
    </button>
  );
}

// ── Standalone leaf row (used by Pinned + Recent — no tree connector) ─────────

interface StandaloneRowProps {
  entry: ReportEntry;
  isActive: boolean;
  isDimmed: boolean;
  withQuery: (href: string) => string;
  isPinned: boolean;
  onPin: () => void;
  query?: string;
}

function StandaloneRow({
  entry,
  isActive,
  isDimmed,
  withQuery,
  isPinned,
  onPin,
  query = "",
}: StandaloneRowProps) {
  if (!entry.path) return null;

  return (
    <li>
      <Link
        href={withQuery(entry.path)}
        className={cn(
          "group/row flex items-center gap-2 px-3 transition-colors duration-150",
          ROW_HEIGHT_CLASS,
          isDimmed && "opacity-40",
          isActive
            ? "bg-teal-50 text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
            : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60",
        )}
      >
        <span className="block min-w-0 flex-1 truncate text-sm" title={entry.name}>
          <HighlightedText text={entry.name} query={query} />
        </span>
        <StarBtn isPinned={isPinned} onToggle={onPin} />
      </Link>
    </li>
  );
}

// ── Tree leaf row (child inside a group — has connector tick) ─────────────────

interface TreeRowProps {
  entry: ReportEntry;
  isActive: boolean;
  isDimmed: boolean;
  withQuery: (href: string) => string;
  isPinned: boolean;
  onPin: () => void;
  tabIndex?: number;
  query?: string;
}

function TreeRow({
  entry,
  isActive,
  isDimmed,
  withQuery,
  isPinned,
  onPin,
  tabIndex,
  query = "",
}: TreeRowProps) {
  const rowInner = (
    <>
      {/* horizontal tick */}
      <span
        aria-hidden
        className={cn(
          "absolute top-1/2 h-px w-2.5 -translate-y-1/2",
          isActive
            ? "bg-teal-300 dark:bg-teal-700"
            : "bg-slate-200 dark:bg-slate-700",
        )}
        style={{ left: `${CONNECTOR_LEFT_PX}px` }}
      />
      {/* selection dot — sits on the connector at this row */}
      {isActive && (
        <span
          aria-hidden
          className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500"
          style={{ left: `${CONNECTOR_LEFT_PX}px` }}
        />
      )}
      <span
        className={cn(
          "block min-w-0 flex-1 truncate text-sm",
          isActive ? "font-medium" : "",
        )}
        title={entry.name}
      >
        <HighlightedText text={entry.name} query={query} />
      </span>
    </>
  );

  const rowClass = cn(
    "group/row relative flex items-center gap-2 transition-colors",
    ROW_HEIGHT_CLASS,
    isDimmed && "opacity-40",
  );

  // Padding-left: connector at 24px, tick extends 10px → text starts at ~40px
  const leftPad = "pl-10 pr-3";

  if (!entry.path) return null;

  return (
    <li>
      <Link
        href={withQuery(entry.path)}
        tabIndex={tabIndex}
        className={cn(
          rowClass,
          leftPad,
          "transition-colors duration-150",
          isActive
            ? "bg-teal-50 text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
            : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60",
        )}
      >
        {rowInner}
        <StarBtn isPinned={isPinned} onToggle={onPin} />
      </Link>
    </li>
  );
}

// ── Group (parent + children) ──────────────────────────────────────────────────

interface GroupBlockProps {
  group: ReportGroup;
  open: boolean;
  onToggle: () => void;
  entries: ReportEntry[];
  pathname: string;
  withQuery: (href: string) => string;
  isPinned: (path: string) => boolean;
  togglePin: (path: string) => void;
  query: string;
  visibleChildren: Set<string>;
}

function GroupBlock({
  group,
  open,
  onToggle,
  entries,
  pathname,
  withQuery,
  isPinned,
  togglePin,
  query,
  visibleChildren,
}: GroupBlockProps) {
  const Icon = GROUP_ICONS[group];

  return (
    <div>
      {/* Parent row */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "group/row flex w-full items-center gap-2 px-3 text-left transition-colors duration-150",
          ROW_HEIGHT_CLASS,
          open
            ? "bg-slate-100 dark:bg-slate-800/80"
            : "hover:bg-slate-50 dark:hover:bg-slate-800/60",
        )}
      >
        <Icon
          className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
          strokeWidth={1.5}
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
          {group}
        </span>
        <ChevronRight
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ease-out dark:text-slate-500",
            open && "rotate-90",
          )}
          strokeWidth={1.5}
        />
      </button>

      {/* Children — animated via grid-template-rows 0fr ↔ 1fr */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <div className="relative">
            {/* Vertical connector — runs from just below parent down to past last tick */}
            <span
              aria-hidden
              className="absolute top-0 bottom-3 w-px bg-slate-200 dark:bg-slate-700"
              style={{ left: `${CONNECTOR_LEFT_PX}px` }}
            />
            <ul className="pb-2">
              {entries.map((entry) => {
                const isActive = pathname === entry.path;
                const isDimmed = query !== "" && !visibleChildren.has(entry.id);
                return (
                  <TreeRow
                    key={entry.id}
                    entry={entry}
                    isActive={isActive}
                    isDimmed={isDimmed}
                    withQuery={withQuery}
                    isPinned={Boolean(entry.path && isPinned(entry.path))}
                    onPin={() => entry.path && togglePin(entry.path)}
                    tabIndex={open ? 0 : -1}
                    query={query}
                  />
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function ReportsNavV1() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pinned, toggle, isPinned } = useReportsPinned();

  const [search, setSearch] = useState("");

  const queryStr = searchParams.toString();
  const withQuery = (href: string) => (queryStr ? `${href}?${queryStr}` : href);

  // Active group
  const activeGroup = useMemo<ReportGroup | null>(() => {
    const entry = REPORTS_CATALOG.find((r) => r.path === pathname);
    return entry?.group ?? null;
  }, [pathname]);

  // Open state — only one group open at a time. Default: the active report's
  // group, falling back to Overview on first load.
  const [openGroups, setOpenGroups] = useState<Set<ReportGroup>>(
    () => new Set<ReportGroup>([activeGroup ?? "Overview"]),
  );

  // When the active group changes due to navigation (e.g., clicking a pinned
  // item from another group), collapse other groups and open the active one.
  useEffect(() => {
    if (!activeGroup) return;
    setOpenGroups((prev) => {
      if (prev.size === 1 && prev.has(activeGroup)) return prev;
      return new Set<ReportGroup>([activeGroup]);
    });
  }, [activeGroup]);

  function toggleGroup(group: ReportGroup) {
    setOpenGroups((prev) => {
      const wasOpen = prev.has(group);
      if (wasOpen) {
        return new Set();
      }
      return new Set<ReportGroup>([group]);
    });

    // Navigate to the first unlocked child when opening a group
    const isCurrentlyOpen = openGroups.has(group);
    if (!isCurrentlyOpen) {
      const firstChild = REPORTS_CATALOG.find(
        (r) => r.group === group && !r.locked && r.path,
      );
      if (firstChild?.path && pathname !== firstChild.path) {
        router.push(withQuery(firstChild.path));
      }
    }
  }

  const q = search.trim().toLowerCase();

  // Per-entry visibility map for current query
  const visibleChildren = useMemo<Set<string>>(() => {
    const s = new Set<string>();
    if (!q) {
      REPORTS_CATALOG.forEach((e) => s.add(e.id));
      return s;
    }
    REPORTS_CATALOG.forEach((e) => {
      if (`${e.name} ${e.description}`.toLowerCase().includes(q)) s.add(e.id);
    });
    return s;
  }, [q]);

  // Groups with at least one match (drives auto-expand on search)
  const groupsWithMatches = useMemo<Set<ReportGroup>>(() => {
    const s = new Set<ReportGroup>();
    if (!q) return s;
    REPORTS_CATALOG.forEach((e) => {
      if (visibleChildren.has(e.id)) s.add(e.group);
    });
    return s;
  }, [q, visibleChildren]);

  // Entries for Pinned section
  const pinnedEntries = pinned
    .map((p) => getReportByPath(p))
    .filter((e): e is ReportEntry => e != null && !e.locked);

  return (
    <aside
      className="flex h-screen w-[248px] shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900"
      data-testid="reports-nav-v1"
    >
      {/* ── Non-scrolling header region ───────────────────────────── */}
      <div className="shrink-0">
        {/* Search */}
        <div className="px-3 pt-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports…"
              className="w-full rounded-[6px] border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>
        </div>

        {/* Pinned */}
        <div>
          <SectionLabel>Pinned</SectionLabel>
          {pinnedEntries.length === 0 ? (
            <p className="px-3 pb-2 text-sm text-slate-500 dark:text-slate-400">
              Star a report to pin it here.
            </p>
          ) : (
            <ul className="pb-1">
              {pinnedEntries.map((entry) => (
                <StandaloneRow
                  key={entry.id}
                  entry={entry}
                  isActive={pathname === entry.path}
                  isDimmed={false}
                  withQuery={withQuery}
                  isPinned
                  onPin={() => entry.path && toggle(entry.path)}
                  query={q}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Divider between header region and browse */}
        <div className="mx-3 border-t border-slate-200 dark:border-slate-800" />
      </div>

      {/* ── Scrolling browse region ───────────────────────────────── */}
      <nav
        aria-label="Report categories"
        className="min-h-0 flex-1 overflow-y-auto py-1"
      >
        {REPORT_GROUP_META.map(({ group }) => {
          const entries = REPORTS_CATALOG.filter((r) => r.group === group && !r.locked);
          const isOpen = openGroups.has(group) || groupsWithMatches.has(group);

          // When searching, hide groups with no matches at all
          if (q && !groupsWithMatches.has(group)) return null;

          return (
            <GroupBlock
              key={group}
              group={group}
              open={isOpen}
              onToggle={() => toggleGroup(group)}
              entries={entries}
              pathname={pathname}
              withQuery={withQuery}
              isPinned={isPinned}
              togglePin={toggle}
              query={q}
              visibleChildren={visibleChildren}
            />
          );
        })}
      </nav>
    </aside>
  );
}
