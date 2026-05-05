"use client"; // Client: displays customer context for selected conversation

import Link from "next/link";
import { useTranslations } from "next-intl";

import type { ChatConversation } from "../types";

interface ThreadContextRailProps {
  asSheet?: boolean;
  conversation: ChatConversation;
}

export const ThreadContextRail = ({ asSheet = false, conversation }: ThreadContextRailProps) => {
  const t = useTranslations("messaging");

  const content = (
    <div className="space-y-3">
        <section className="rounded-lg border border-slate-200 bg-white p-3 dark:border-navy-600 dark:bg-navy-800">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("contextCustomerTitle")}
          </h3>
          <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {conversation.customer.fullName}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t("contextNoEmail")}
          </p>
          <Link
            className="mt-3 inline-flex text-xs font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
            href={`/customers/${conversation.customer.customerId}`}
          >
            {t("openCustomer")}
          </Link>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-3 dark:border-navy-600 dark:bg-navy-800">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("contextVehiclesTitle")}
          </h3>
          <ul className="mt-2 space-y-1.5">
            <li className="text-xs text-slate-500 dark:text-slate-400">{t("noVehicle")}</li>
          </ul>
        </section>
      </div>
  );

  if (asSheet) {
    return content;
  }

  return (
    <aside className="hidden w-80 shrink-0 border-l border-slate-200 bg-slate-50 p-4 xl:block dark:border-navy-600 dark:bg-navy-900">
      {content}
    </aside>
  );
};
