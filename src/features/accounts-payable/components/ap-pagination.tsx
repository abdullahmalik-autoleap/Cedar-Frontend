"use client";

import { useTranslations } from "next-intl";

import { ListPagination } from "@/shared/components/ui/list-pagination";

interface ApPaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export const ApPagination = ({
  page,
  pageSize,
  totalCount,
  onPageChange,
  disabled,
}: ApPaginationProps) => {
  const t = useTranslations("accountsPayable");

  return (
    <ListPagination
      page={page}
      pageSize={pageSize}
      totalCount={totalCount}
      onPageChange={onPageChange}
      disabled={disabled}
      rangeLabel={(start, end, total) => t("pageRange", { start, end, total })}
      previousLabel={t("previous")}
      nextLabel={t("next")}
    />
  );
};
