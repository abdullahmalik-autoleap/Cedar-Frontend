"use client";

import { Info } from "lucide-react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";

// ── Types ────────────────────────────────────────────
interface CardHeaderInfoProps {
  /** Accessible name for the info control (e.g. translated "More information"). */
  ariaLabel: string;
  /** Explanatory text from the API; nothing is rendered if empty. */
  text?: string | null;
}

// ── Component ─────────────────────────────────────────
export const CardHeaderInfo = ({ ariaLabel, text }: CardHeaderInfoProps) => {
  const trimmed = text?.trim();
  if (!trimmed) return null;

  return <InfoTip ariaLabel={ariaLabel} text={trimmed} />;
};

/**
 * Portal-based tooltip that escapes overflow:auto/hidden ancestors.
 * Separated from the guard so hooks are never called conditionally.
 */
function InfoTip({ ariaLabel, text }: { ariaLabel: string; text: string }) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  function show() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ top: rect.top, left: rect.left + rect.width / 2 });
  }

  function hide() {
    setPos(null);
  }

  return (
    <span className="ml-1 inline-flex align-middle">
      <span
        ref={triggerRef}
        tabIndex={0}
        role="img"
        className="rounded p-0.5 text-slate-400 outline-none hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-teal-600 dark:text-slate-500 dark:hover:text-slate-300 dark:focus-visible:ring-teal-500"
        aria-label={ariaLabel}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
      </span>
      {pos &&
        createPortal(
          <span
            role="tooltip"
            style={{ top: pos.top, left: pos.left }}
            className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-[calc(100%+6px)] rounded-md border border-slate-200 bg-white px-2 py-1.5 text-left text-xs font-normal font-sans text-slate-700 shadow-md w-56 max-w-[min(14rem,calc(100vw-2rem))] dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200"
          >
            {text}
          </span>,
          document.body
        )}
    </span>
  );
}
