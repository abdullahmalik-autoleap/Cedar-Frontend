import { useTranslations } from "next-intl";

import { getFamilyLabelKey, type TagManagementFamily } from "../lib/tag-management-model";

interface TagManagementFiltersProps {
  family: TagManagementFamily | "all";
  onFamilyChange: (family: TagManagementFamily | "all") => void;
  families: TagManagementFamily[];
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
}

export const TagManagementFilters = ({
  family,
  onFamilyChange,
  families,
  searchTerm,
  onSearchTermChange,
}: TagManagementFiltersProps) => {
  const t = useTranslations("settingsTags");

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-[#243044]">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onFamilyChange("all")}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            family === "all"
              ? "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#1A2234] dark:text-slate-300 dark:hover:bg-[#243044]"
          }`}
        >
          {t("family.all")}
        </button>
        {families.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onFamilyChange(item)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              family === item
                ? "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#1A2234] dark:text-slate-300 dark:hover:bg-[#243044]"
            }`}
          >
            {t(getFamilyLabelKey(item))}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{t("searchLabel")}</span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#243044] dark:bg-[#2D3B52] dark:text-slate-100"
        />
      </label>
    </div>
  );
};

