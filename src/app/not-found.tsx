import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("common");

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center font-sans text-gray-900 dark:text-gray-100">
      <h1 className="text-xl font-bold">{t("notFoundTitle")}</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{t("notFoundBody")}</p>
      <Link
        href="/"
        className="mt-8 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
      >
        {t("backHome")}
      </Link>
    </div>
  );
}
