"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/shared/lib/cn";

interface CopyValueButtonProps {
  value: string;
  className?: string;
  hoverOnly?: boolean;
  label?: string;
}

export const CopyValueButton = ({
  value,
  className,
  hoverOnly = true,
  label = "Copy value",
}: CopyValueButtonProps) => {
  const [copied, setCopied] = useState(false);
  const copyValue = value.trim();

  useEffect(() => {
    if (!copied) return;
    const timeoutId = window.setTimeout(() => setCopied(false), 1200);
    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  if (!copyValue) return null;

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : "Copy"}
      onClick={async (event) => {
        event.stopPropagation();
        try {
          await navigator.clipboard.writeText(copyValue);
          setCopied(true);
        } catch {
          // Ignore clipboard failures silently for unsupported browsers/contexts.
        }
      }}
      className={cn(
        "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-gray-400 transition-opacity hover:text-gray-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-500 dark:text-gray-500 dark:hover:text-gray-200",
        hoverOnly
          ? "opacity-0 group-hover/copy-field:opacity-100 group-focus-within/copy-field:opacity-100"
          : "opacity-100",
        className
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};
