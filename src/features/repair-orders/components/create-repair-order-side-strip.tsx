"use client";

interface CreateRepairOrderSideStripProps {
  customerName: string | null;
  vehicleLabel: string | null;
  onBack: () => void;
  disabled: boolean;
  labels: {
    backButton: string;
    customerHeading: string;
    vehicleHeading: string;
  };
}

export function CreateRepairOrderSideStrip({
  customerName,
  vehicleLabel,
  onBack,
  disabled,
  labels,
}: CreateRepairOrderSideStripProps) {
  return (
    <section className="flex min-h-0 flex-col gap-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <button
        type="button"
        onClick={onBack}
        disabled={disabled}
        className="self-start rounded-lg px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-50 disabled:opacity-50 dark:text-teal-300 dark:hover:bg-teal-950/50"
      >
        {labels.backButton}
      </button>
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500 dark:text-zinc-400">
          {labels.customerHeading}
        </p>
        <p className="mt-0.5 text-sm font-medium text-stone-900 dark:text-zinc-100">{customerName ?? "—"}</p>
      </div>
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500 dark:text-zinc-400">
          {labels.vehicleHeading}
        </p>
        <p className="mt-0.5 text-sm font-medium text-stone-900 dark:text-zinc-100">{vehicleLabel ?? "—"}</p>
      </div>
    </section>
  );
}
