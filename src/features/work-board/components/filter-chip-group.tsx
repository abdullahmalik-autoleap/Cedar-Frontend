"use client";

interface ChipItem {
  id: string;
  label: string;
  color?: string;
  initials?: string;
}

interface FilterChipGroupProps {
  items: ChipItem[];
  selected: string[];
  onToggle: (id: string) => void;
}

export const FilterChipGroup = ({ items, selected, onToggle }: FilterChipGroupProps) => {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const active = selected.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onToggle(item.id)}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? "bg-teal-100 text-teal-800 ring-1 ring-teal-400/50 dark:bg-teal-900/40 dark:text-teal-200 dark:ring-teal-500/40"
                : "bg-slate-100 text-gray-600 hover:bg-slate-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
            }`}
          >
            {item.initials && (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gray-300 text-[9px] font-bold text-gray-700 dark:bg-gray-600 dark:text-gray-200">
                {item.initials}
              </span>
            )}
            {item.color && !item.initials && (
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
            )}
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
