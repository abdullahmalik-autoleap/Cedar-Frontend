"use client";

interface RoStatusBadgeProps {
  name: string | undefined;
  color?: string | undefined;
}

/**
 * Colored pill for workflow status. Uses the server-provided color
 * when available, otherwise falls back to a neutral gray.
 */
export const RoStatusBadge = ({ name, color }: RoStatusBadgeProps) => {
  if (!name) return <span className="text-gray-400">—</span>;

  if (color) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800 dark:bg-gray-800 dark:text-gray-200"
      >
        <span
          className="inline-block size-2 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
          aria-hidden
        />
        {name}
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800 dark:bg-gray-800 dark:text-gray-200">
      {name}
    </span>
  );
};
