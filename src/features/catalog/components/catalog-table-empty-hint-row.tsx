"use client";

interface CatalogTableEmptyHintRowProps {
  colSpan: number;
  message: string;
}

/** Single full-width row for “select location”, “no results”, etc., while thead stays visible. */
export function CatalogTableEmptyHintRow({ colSpan, message }: CatalogTableEmptyHintRowProps) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
      >
        {message}
      </td>
    </tr>
  );
}
