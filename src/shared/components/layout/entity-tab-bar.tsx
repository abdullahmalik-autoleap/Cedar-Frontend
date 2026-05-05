"use client";

export interface EntityTabItem {
  id: string;
  label: string;
  count?: number;
}

interface EntityTabBarProps {
  tabs: EntityTabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  className?: string;
}

export function EntityTabBar({
  tabs,
  activeTab,
  onTabChange,
  className = "",
}: EntityTabBarProps) {
  return (
    <div
      className={`-mx-1 overflow-x-auto border-b border-gray-200 dark:border-gray-700 ${className}`}
    >
      <div role="tablist" className="flex min-w-max gap-1 px-1 pb-px">
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`relative whitespace-nowrap rounded-t-lg px-3 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "text-teal-700 dark:text-teal-400"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
              }`}
            >
              {tab.label}
              {typeof tab.count === "number" ? (
                <span
                  className={`ml-1.5 rounded-full px-1.5 py-0.5 text-xs font-medium ${
                    active
                      ? "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200"
                      : "bg-slate-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {tab.count}
                </span>
              ) : null}
              {active ? (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-teal-600 dark:bg-teal-500" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
