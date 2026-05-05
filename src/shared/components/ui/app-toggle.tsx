"use client";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Types ────────────────────────────────────────────

interface AppToggleOption {
  label: string;
  key?: string;
}

interface AppToggleProps {
  options: AppToggleOption[];
  selectedIndex: number;
  onChanged: (index: number) => void;
  className?: string;
}

// ── Component ────────────────────────────────────────

export const AppToggle = ({
  options,
  selectedIndex,
  onChanged,
  className,
}: AppToggleProps) => {
  return (
    <div
      className={cn(
        "relative flex rounded-full border border-slate-200 bg-slate-50 p-1",
        className,
      )}
    >
      {/* Animated pill */}
      <div
        className="absolute inset-y-1 rounded-full bg-teal-700 transition-all duration-[280ms] ease-[cubic-bezier(0.33,1,0.68,1)]"
        style={{
          width: `${100 / options.length}%`,
          left: `calc(${(selectedIndex / options.length) * 100}% + 4px)`,
          right: "auto",
          maxWidth: `calc(${100 / options.length}% - 8px)`,
        }}
      />

      {options.map((option, i) => (
        <button
          key={option.key ?? option.label}
          type="button"
          onClick={() => {
            if (i !== selectedIndex) onChanged(i);
          }}
          className={cn(
            "relative z-10 flex-1 cursor-pointer py-1.5 text-center transition-colors duration-250",
            textStyle.label,
            i === selectedIndex ? "text-white" : "text-slate-900",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
