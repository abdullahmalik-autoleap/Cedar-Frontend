"use client"; // Client: interactive switch button with internal handler

// ── Types ────────────────────────────────────────────

interface ToggleProps {
  value: boolean;
  onChange: () => void;
  disabled: boolean;
  label: string;
}

// ── Component ────────────────────────────────────────

export const TireStorageToggle = ({ value, onChange, disabled, label }: ToggleProps) => {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={onChange}
        disabled={disabled}
        className={[
          "relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2",
          value ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-600",
          disabled ? "cursor-not-allowed opacity-50" : "",
        ].join(" ")}
      >
        <span
          className={[
            "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition-transform",
            value ? "translate-x-4" : "translate-x-0",
          ].join(" ")}
        />
      </button>
      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</span>
    </label>
  );
};
