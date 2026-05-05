"use client"; // Client: interactive collapsible sections + show-more

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  Clock,
  FileText,
  MessageSquare,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Wrench,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

import type { RoSummaryDataPoint, RoSummaryResponse, RoSummarySection } from "../types";
import { RoSummarySectionType, RoSummarySeverity } from "../types";

// ── Types ────────────────────────────────────────────

interface RoSummaryPanelProps {
  data: RoSummaryResponse;
}

// ── Constants ────────────────────────────────────────

const EXPANDED_BY_DEFAULT = new Set<string>([
  RoSummarySectionType.CONCERNS,
  RoSummarySectionType.UPSELL_OPPORTUNITIES,
  RoSummarySectionType.DEFERRED_WORK,
]);

const MAX_VISIBLE_ITEMS = 3;

// ── Section icon mapping ────────────────────────────

function sectionIcon(type: string) {
  switch (type) {
    case RoSummarySectionType.CONCERNS:
      return <MessageSquare className="h-3.5 w-3.5" />;
    case RoSummarySectionType.SHOP_NOTES:
      return <FileText className="h-3.5 w-3.5" />;
    case RoSummarySectionType.UPSELL_OPPORTUNITIES:
      return <CircleAlert className="h-3.5 w-3.5" />;
    case RoSummarySectionType.MAINTENANCE_DUE:
      return <Wrench className="h-3.5 w-3.5" />;
    case RoSummarySectionType.RECENT_HISTORY:
      return <Clock className="h-3.5 w-3.5" />;
    case RoSummarySectionType.DEFERRED_WORK:
      return <AlertTriangle className="h-3.5 w-3.5" />;
    default:
      return <Sparkles className="h-3.5 w-3.5" />;
  }
}

function severityStyles(severity: string | undefined) {
  switch (severity) {
    case RoSummarySeverity.ATTENTION:
      return "border-red-200 bg-red-50";
    case RoSummarySeverity.WARNING:
      return "border-amber-200 bg-amber-50";
    default:
      return "border-slate-100 bg-white";
  }
}

function severityDot(severity: string | undefined) {
  switch (severity) {
    case RoSummarySeverity.ATTENTION:
      return "bg-red-500";
    case RoSummarySeverity.WARNING:
      return "bg-amber-500";
    default:
      return "bg-slate-300";
  }
}

function severityLabel(severity: string | undefined): string | null {
  switch (severity) {
    case RoSummarySeverity.ATTENTION:
      return "No record";
    case RoSummarySeverity.WARNING:
      return "May be overdue";
    case RoSummarySeverity.INFO:
      return "Done recently";
    default:
      return null;
  }
}

// ── Data point row ──────────────────────────────────

function DataPointRow({ point }: { point: RoSummaryDataPoint }) {
  const label = severityLabel(point.severity);
  return (
    <div className={cn("rounded-md border p-2.5", severityStyles(point.severity))}>
      <div className="flex items-start gap-2">
        <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", severityDot(point.severity))} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <p className={cn(textStyle.bodyMedium, "text-slate-800")}>{point.label}</p>
            {label && (
              <span
                className={cn(
                  textStyle.caption,
                  "shrink-0 text-xs",
                  point.severity === RoSummarySeverity.ATTENTION
                    ? "text-red-600"
                    : point.severity === RoSummarySeverity.WARNING
                      ? "text-amber-600"
                      : "text-slate-400"
                )}
              >
                {label}
              </span>
            )}
          </div>
          {point.detail && (
            <p className={cn(textStyle.caption, "mt-0.5 text-slate-500")}>{point.detail}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Collapsible section ─────────────────────────────

function SummarySection({ section }: { section: RoSummarySection }) {
  const isVerbatim =
    section.type === RoSummarySectionType.CONCERNS ||
    section.type === RoSummarySectionType.SHOP_NOTES;

  const defaultExpanded = EXPANDED_BY_DEFAULT.has(section.type);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showAll, setShowAll] = useState(false);

  const itemCount = section.dataPoints.length;
  const needsTruncation = !isVerbatim && itemCount > MAX_VISIBLE_ITEMS;
  const visiblePoints =
    needsTruncation && !showAll
      ? section.dataPoints.slice(0, MAX_VISIBLE_ITEMS)
      : section.dataPoints;
  const hiddenCount = itemCount - MAX_VISIBLE_ITEMS;

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center gap-2 px-3 py-2.5"
      >
        <span className="text-slate-500">
          {sectionIcon(section.type)}
        </span>
        <span
          className={cn(
            textStyle.captionMedium,
            "flex-1 text-left uppercase tracking-wider text-slate-700"
          )}
        >
          {section.title}
        </span>
        {!isExpanded && itemCount > 0 && (
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">
            {itemCount}
          </span>
        )}
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        )}
      </button>

      {isExpanded && (
        <div className="border-t border-slate-100 px-3 pb-3 pt-2">
          {isVerbatim ? (
            <div className="space-y-2">
              {section.dataPoints.map((dp, i) => (
                <div key={i} className="rounded-md border border-slate-100 bg-slate-50 p-2.5">
                  <p className={cn(textStyle.bodyMedium, "whitespace-pre-wrap text-slate-700")}>
                    {dp.label}
                  </p>
                  {dp.detail && (
                    <p className={cn(textStyle.caption, "mt-1 text-slate-500")}>{dp.detail}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                {visiblePoints.map((dp, i) => (
                  <DataPointRow key={i} point={dp} />
                ))}
              </div>
              {needsTruncation && !showAll && (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className={cn(
                    textStyle.captionMedium,
                    "mt-2 w-full rounded-md border border-slate-200 py-1.5 text-center text-slate-500 active:bg-slate-50"
                  )}
                >
                  Show all ({itemCount})  ·  {hiddenCount} more
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main panel ──────────────────────────────────────

export const RoSummaryPanel = ({ data }: RoSummaryPanelProps) => {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  return (
    <div className="mx-4 mt-4 space-y-3">
      {/* Headline */}
      <div className="rounded-lg border border-teal-200 bg-teal-50 p-3">
        <div className="flex items-start gap-2">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <p className={cn(textStyle.bodyMedium, "text-slate-900")}>{data.headline}</p>
        </div>
      </div>

      {/* Sections */}
      {data.sections.map((section, i) => (
        <SummarySection key={`${section.type}-${i}`} section={section} />
      ))}

      {/* Feedback */}
      <div className="flex items-center justify-end gap-1 pt-1">
        {feedback ? (
          <span className={cn(textStyle.caption, "text-slate-400")}>Thanks for the feedback</span>
        ) : (
          <>
            <span className={cn(textStyle.caption, "mr-1 text-slate-400")}>Helpful?</span>
            <button
              type="button"
              onClick={() => setFeedback("up")}
              className="rounded-full p-1.5 text-slate-400 transition-colors active:bg-slate-100"
              aria-label="Helpful"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFeedback("down")}
              className="rounded-full p-1.5 text-slate-400 transition-colors active:bg-slate-100"
              aria-label="Not helpful"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ── Loading skeleton ────────────────────────────────

const LOADING_STAGES = [
  "Checking vehicle history…",
  "Reviewing maintenance records…",
  "Building your briefing…",
] as const;

export function RoSummarySkeleton() {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i = Math.min(i + 1, LOADING_STAGES.length - 1);
      setStageIdx(i);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mx-4 mt-4">
      <div className="rounded-lg border border-teal-200 bg-teal-50 p-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-4 w-4 shrink-0 animate-pulse text-teal-600" />
          <p className={cn(textStyle.bodyMedium, "text-teal-700")}>
            {LOADING_STAGES[stageIdx]}
          </p>
        </div>
      </div>
    </div>
  );
}
