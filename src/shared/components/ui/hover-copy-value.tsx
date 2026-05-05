"use client";

import { Check, Copy } from "lucide-react";
import { type MouseEvent, useEffect, useState } from "react";

import { cn } from "@/shared/lib/cn";

interface HoverCopyValueProps {
  value: string;
  displayValue?: string;
  className?: string;
  valueClassName?: string;
  buttonClassName?: string;
  triggerMode?: "button" | "span";
}

export const HoverCopyValue = ({
  value,
  displayValue,
  className,
  valueClassName,
  buttonClassName,
  triggerMode = "button",
}: HoverCopyValueProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeoutId = window.setTimeout(() => setCopied(false), 1200);
    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  const trimmedValue = value.trim();
  const canCopy = trimmedValue.length > 0;
  const text = displayValue ?? value;
  const handleCopyClick = async (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(trimmedValue);
      setCopied(true);
    } catch {
      // Ignore clipboard failures silently for unsupported browsers/contexts.
    }
  };

  return (
    <span className={cn("group/copy inline-flex min-w-0 items-center gap-1.5", className)}>
      <span className={cn("truncate", valueClassName)}>{text}</span>
      {canCopy ? (
        triggerMode === "span" ? (
          <span
            aria-hidden
            title={copied ? "Copied" : "Copy"}
            onClick={handleCopyClick}
            className={cn(
              "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-gray-400 opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-within/copy:opacity-100 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200",
              buttonClassName
            )}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </span>
        ) : (
          <button
            type="button"
            aria-label={copied ? "Copied" : "Copy value"}
            title={copied ? "Copied" : "Copy"}
            onClick={handleCopyClick}
            className={cn(
              "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-gray-400 opacity-0 transition-opacity group-hover/copy:opacity-100 group-focus-within/copy:opacity-100 hover:text-gray-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-500 dark:text-gray-500 dark:hover:text-gray-200",
              buttonClassName
            )}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )
      ) : null}
    </span>
  );
};
