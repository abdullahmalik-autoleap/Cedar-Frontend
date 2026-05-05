"use client";

interface ReportingDateRangeProps {
  startDate: string;
  endDate: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  startLabel: string;
  endLabel: string;
  disabled?: boolean;
}

export const ReportingDateRange = ({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  startLabel,
  endLabel,
  disabled = false,
}: ReportingDateRangeProps) => {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex min-w-[140px] flex-col gap-1">
        <label htmlFor="ap-report-start" className="text-xs font-medium text-gray-600 dark:text-gray-400">
          {startLabel}
        </label>
        <input
          id="ap-report-start"
          type="date"
          value={startDate}
          onChange={(e) => onStartChange(e.target.value)}
          disabled={disabled}
          className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </div>
      <div className="flex min-w-[140px] flex-col gap-1">
        <label htmlFor="ap-report-end" className="text-xs font-medium text-gray-600 dark:text-gray-400">
          {endLabel}
        </label>
        <input
          id="ap-report-end"
          type="date"
          value={endDate}
          onChange={(e) => onEndChange(e.target.value)}
          disabled={disabled}
          className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </div>
    </div>
  );
};
