"use client"; // Client: placeholder screen with i18n

import { MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";

// ── Component ────────────────────────────────────────

export const TechMessagesScreen = () => {
  const t = useTranslations("techMessages");

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-20">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <MessageSquare className="h-8 w-8 text-slate-400" strokeWidth={1.5} />
      </div>
      <h2 className={cn(textStyle.h2, "mt-4 text-slate-900")}>
        {t("title")}
      </h2>
      <p className={cn(textStyle.body, "mt-2 max-w-xs text-center text-slate-500")}>
        {t("comingSoonDescription")}
      </p>
    </div>
  );
};
