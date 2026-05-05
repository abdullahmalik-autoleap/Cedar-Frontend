import type { LucideIcon } from "lucide-react";

export interface EntityInfoField {
  label: string;
  value: React.ReactNode;
  /** Use Menlo for IDs, amounts in mono context, etc. */
  mono?: boolean;
  /** Full row width in the grid */
  fullWidth?: boolean;
}

interface EntityInfoSectionProps {
  title: string;
  icon?: LucideIcon;
  fields: EntityInfoField[];
  className?: string;
}

export function EntityInfoSection({
  title,
  icon: Icon,
  fields,
  className = "",
}: EntityInfoSectionProps) {
  if (fields.length === 0) return null;

  return (
    <section
      className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900 ${className}`}
    >
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
        {Icon ? <Icon className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} /> : null}
        {title}
      </h3>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((f, i) => (
          <div
            key={`${f.label}-${i}`}
            className={f.fullWidth ? "sm:col-span-2 lg:col-span-3" : undefined}
          >
            <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">{f.label}</dt>
            <dd
              className={`mt-0.5 text-sm text-gray-900 dark:text-gray-100 ${
                f.mono ? "font-mono text-xs" : ""
              }`}
            >
              {f.value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
