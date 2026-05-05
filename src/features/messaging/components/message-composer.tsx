"use client"; // Client: controlled textarea + send interaction

// ── Imports ──────────────────────────────────────────
import { useEffect, useRef, useState } from "react";

import { LockKeyhole, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────

interface MessageComposerProps {
  contactId: string;
  customerId: string;
  isContactClosed: boolean;
}

// ── Component ────────────────────────────────────────

export const MessageComposer = ({ contactId: _contactId, customerId: _customerId, isContactClosed }: MessageComposerProps) => {
  const t = useTranslations("messaging");
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  function handleSend() {
    if (!text.trim() || isSending) return;
    setIsSending(true);
    toast.success("Message sent (mock)");
    setText("");
    setIsSending(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSend();
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (isContactClosed) {
    return (
      <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-4 dark:border-navy-600 dark:bg-navy-800">
        <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <LockKeyhole className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{t("composerClosedHint")}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 dark:border-navy-600 dark:bg-navy-900">
      <div className={cn(
        "flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2",
        "focus-within:border-teal-700",
        "dark:border-navy-600 dark:bg-navy-700"
      )}>
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder={t("composerPlaceholder")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
          className={cn(
            "flex-1 resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400",
            "focus:outline-none",
            "dark:text-slate-100 dark:placeholder:text-slate-500",
            "disabled:opacity-50"
          )}
          style={{ minHeight: 24, maxHeight: 120 }}
          aria-label={t("composerMessageAria")}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim() || isSending}
          aria-label={t("composerSendAria")}
          className={cn(
            "mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all",
            text.trim()
              ? "bg-teal-700 text-white hover:bg-teal-800"
              : "bg-slate-200 text-slate-400 dark:bg-navy-600 dark:text-slate-500",
            "disabled:cursor-not-allowed"
          )}
        >
          <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>
      <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
        {t("composerFootnote")}
      </p>
    </div>
  );
};
