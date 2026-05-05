"use client";

import { History, SendHorizontal, Sparkles } from "lucide-react";

interface CommandBarInputProps {
  inputId?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  busy?: boolean;
  onSubmit: () => void;
  onArrowDown: () => void;
  onArrowUp: () => void;
  onEscape: () => void;
  onShiftTab?: () => void;
  labels: {
    historyAria: string;
    sendAria: string;
  };
}

export const CommandBarInput = ({
  inputId = "command-bar-input",
  value,
  onChange,
  placeholder,
  disabled = false,
  busy = false,
  onSubmit,
  onArrowDown,
  onArrowUp,
  onEscape,
  onShiftTab,
  labels,
}: CommandBarInputProps) => {
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-2.5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <Sparkles
        aria-hidden
        className={`h-5 w-5 shrink-0 text-violet-500 ${busy ? "animate-pulse" : ""}`}
      />
      <input
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
            return;
          }
          if (event.key === "ArrowDown") {
            event.preventDefault();
            onArrowDown();
            return;
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            onArrowUp();
            return;
          }
          if (event.key === "Escape") {
            event.preventDefault();
            onEscape();
            return;
          }
          if (event.key === "Tab" && event.shiftKey) {
            if (!onShiftTab) return;
            event.preventDefault();
            onShiftTab();
          }
        }}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent text-base text-stone-900 outline-none placeholder:text-stone-400 disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-50 dark:placeholder:text-zinc-500"
      />
      <button
        type="button"
        disabled
        aria-label={labels.historyAria}
        className="hidden shrink-0 rounded-full p-2 text-stone-400 md:inline-flex dark:text-zinc-500"
      >
        <History className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled}
        aria-label={labels.sendAria}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SendHorizontal className="h-5 w-5" />
      </button>
    </div>
  );
};
