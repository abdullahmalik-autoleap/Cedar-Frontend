import { Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { getFamilyLabelKey, type TagManagementRow } from "../lib/tag-management-model";

interface TagManagementTableProps {
  rows: TagManagementRow[];
  onEdit: (row: TagManagementRow) => void;
  onArchive: (row: TagManagementRow) => void;
  archiveBusyId?: string | null;
}

export const TagManagementTable = ({
  rows,
  onEdit,
  onArchive,
  archiveBusyId = null,
}: TagManagementTableProps) => {
  const t = useTranslations("settingsTags");

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-300">
        {t("empty")}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#243044]">
      <table className="min-w-full divide-y divide-slate-100 dark:divide-[#243044]">
        <thead className="bg-slate-50 dark:bg-[#1A2234]">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t("columns.name")}</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t("columns.family")}</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t("columns.scope")}</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t("columns.color")}</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t("columns.status")}</th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">{t("columns.actions")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#243044] dark:bg-[#111827]">
          {rows.map((row) => (
            <tr key={`${row.family}-${row.id}`} className="hover:bg-slate-50/70 dark:hover:bg-[#1A2234]">
              <td className="px-3 py-2 text-sm text-slate-900 dark:text-slate-100">{row.name}</td>
              <td className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300">{t(getFamilyLabelKey(row.family))}</td>
              <td className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300">{t(`scope.${row.scope}`)}</td>
              <td className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
                {row.color ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-slate-300" style={{ backgroundColor: row.color }} />
                    <span className="font-mono text-xs">{row.color}</span>
                  </span>
                ) : (
                  "—"
                )}
              </td>
              <td className="px-3 py-2 text-sm">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    row.isActive
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                  }`}
                >
                  {row.isActive ? t("status.active") : t("status.inactive")}
                </span>
              </td>
              <td className="px-3 py-2">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(row)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#243044] dark:text-slate-200 dark:hover:bg-[#1A2234]"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {t("edit")}
                  </button>
                  {row.capabilities.canArchive ? (
                    <button
                      type="button"
                      onClick={() => onArchive(row)}
                      disabled={archiveBusyId === row.id}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {archiveBusyId === row.id ? t("archiving") : t("archive")}
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

