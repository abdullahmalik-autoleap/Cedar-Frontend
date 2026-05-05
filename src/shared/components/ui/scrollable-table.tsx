"use client";

import { useRef, useCallback, useEffect, useState } from "react";

// ── Types ────────────────────────────────────────────

interface ScrollableTableProps {
  children: React.ReactNode;
  loading?: boolean;
  className?: string;
  /** When true, drop outer rounding and side borders so the table sits flush inside a parent card. */
  embedded?: boolean;
}

// ── Helpers ───────────────────────────────────────────

/** Measure total height (including margins) of all DOM siblings after `el`. */
function measureSiblingsBelow(el: HTMLElement): number {
  let height = 0;
  let sibling = el.nextElementSibling;
  while (sibling) {
    const sib = sibling as HTMLElement;
    height += sib.offsetHeight;
    const cs = getComputedStyle(sib);
    height += parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
    sibling = sibling.nextElementSibling;
  }
  return height;
}

// ── Component ────────────────────────────────────────

export const ScrollableTable = ({
  children,
  loading,
  className,
  embedded,
}: ScrollableTableProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const isSyncing = useRef(false);
  const [tableWidth, setTableWidth] = useState(0);
  const [hasOverflowX, setHasOverflowX] = useState(false);
  const [maxH, setMaxH] = useState<number | null>(null);

  const syncTopToMain = useCallback(() => {
    if (isSyncing.current) return;
    isSyncing.current = true;
    requestAnimationFrame(() => {
      if (mainRef.current && topBarRef.current) {
        mainRef.current.scrollLeft = topBarRef.current.scrollLeft;
      }
      isSyncing.current = false;
    });
  }, []);

  const syncMainToTop = useCallback(() => {
    if (isSyncing.current) return;
    isSyncing.current = true;
    requestAnimationFrame(() => {
      if (topBarRef.current && mainRef.current) {
        topBarRef.current.scrollLeft = mainRef.current.scrollLeft;
      }
      isSyncing.current = false;
    });
  }, []);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    function measure() {
      if (!main) return;
      const sw = main.scrollWidth;
      const cw = main.clientWidth;
      setTableWidth(sw);
      setHasOverflowX(sw > cw + 1);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(main);
    if (main.firstElementChild) observer.observe(main.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [children]);

  useEffect(() => {
    const wrapper = wrapperRef.current;

    function calc() {
      const main = mainRef.current;
      if (!main || !wrapper) return;
      const top = main.getBoundingClientRect().top;
      const belowHeight = measureSiblingsBelow(wrapper);
      setMaxH(Math.max(300, window.innerHeight - top - belowHeight - 16));
    }

    calc();
    // Re-calc after siblings render (e.g. pagination appears after data loads)
    const t1 = setTimeout(calc, 150);
    const t2 = setTimeout(calc, 500);
    window.addEventListener("resize", calc);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", calc);
    };
  }, [hasOverflowX]);

  return (
    <div ref={wrapperRef} className={className}>
      {hasOverflowX && (
        <div
          ref={topBarRef}
          onScroll={syncTopToMain}
          className={`scrollbar-visible overflow-x-auto border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50 ${
            embedded
              ? "border-x-0 border-b-0 border-t border-gray-100 dark:border-gray-800"
              : "rounded-t-lg border-x border-t"
          }`}
        >
          <div style={{ width: tableWidth, height: 1 }} />
        </div>
      )}

      <div
        ref={mainRef}
        onScroll={syncMainToTop}
        style={maxH ? { maxHeight: maxH } : undefined}
        className={`scrollbar-visible overflow-auto border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900 ${
          embedded
            ? hasOverflowX
              ? "border-x-0 border-b-0 border-t border-gray-100 dark:border-gray-800"
              : "border-0 border-t border-gray-100 dark:border-gray-800"
            : hasOverflowX
              ? "rounded-b-lg border-x border-b"
              : "rounded-lg border"
        } ${loading ? "opacity-70" : ""}`}
      >
        {children}
      </div>
    </div>
  );
};
