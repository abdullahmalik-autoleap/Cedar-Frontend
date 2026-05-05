"use client";

interface SingleSelectOption {
  value: string;
  label: string;
}

interface SingleSelectGroupProps {
  options: SingleSelectOption[];
  selected: string;
  onSelect: (value: string) => void;
  allLabel?: string;
  onSelectAll?: () => void;
}

export const SingleSelectGroup = ({
  options,
  selected,
  onSelect,
  allLabel,
  onSelectAll,
}: SingleSelectGroupProps) => {
  const buttonClass = (active: boolean) =>
    `rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
      active
        ? "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
        : "bg-slate-100 text-gray-600 hover:bg-slate-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
    }`;

  return (
    <div className="flex flex-wrap gap-1.5">
      {allLabel && onSelectAll ? (
        <button type="button" onClick={onSelectAll} className={buttonClass(!selected)}>
          {allLabel}
        </button>
      ) : null}
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onSelect(option.value)}
          className={buttonClass(selected === option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
