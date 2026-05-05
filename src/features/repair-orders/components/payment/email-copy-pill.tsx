"use client";

import { Check, Mail, Phone } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

interface CopyPillProps {
  value: string;
  icon: ReactNode;
  ariaLabel: string;
  pillClassName: string;
  iconClassName: string;
  textClassName: string;
}

function CopyPill({ value, icon, ariaLabel, pillClassName, iconClassName, textClassName }: CopyPillProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // no-op
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `${ariaLabel} copied` : ariaLabel}
      title={copied ? "Copied!" : "Click to copy"}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 ring-1 ring-inset transition-all active:scale-95",
        pillClassName,
      )}
    >
      <span className={cn("shrink-0", iconClassName)}>
        {copied ? <Check size={11} strokeWidth={2.5} /> : icon}
      </span>
      <span className={cn("max-w-[180px] truncate text-xs font-semibold", textClassName)}>
        {copied ? "Copied!" : value}
      </span>
    </button>
  );
}

export function EmailCopyPill({ email }: { email: string }) {
  return (
    <CopyPill
      value={email}
      icon={<Mail size={11} strokeWidth={1.75} />}
      ariaLabel={`Copy email ${email}`}
      pillClassName="bg-sky-50/80 ring-sky-200/70 hover:bg-sky-100/80 cursor-pointer"
      iconClassName="text-sky-500"
      textClassName="text-sky-700"
    />
  );
}

export function PhoneCopyPill({ phone }: { phone: string }) {
  return (
    <CopyPill
      value={phone}
      icon={<Phone size={11} strokeWidth={1.75} />}
      ariaLabel={`Copy phone ${phone}`}
      pillClassName="bg-teal-50/80 ring-teal-200/70 hover:bg-teal-100/80 cursor-pointer"
      iconClassName="text-teal-500"
      textClassName="text-teal-700"
    />
  );
}
