import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import enMessages from "../../messages/en.json" with { type: "json" };
import esMessages from "../../messages/es.json" with { type: "json" };
import frMessages from "../../messages/fr.json" with { type: "json" };
import { defaultLocale, locales, type Locale } from "./config";

function resolveLocale(cookie: string | undefined, accept: string | null): Locale {
  if (cookie && locales.includes(cookie as Locale)) {
    return cookie as Locale;
  }

  if (accept) {
    const preferred = accept
      .split(",")
      .map((part) => part.split(";")[0]?.trim() ?? "");
    for (const tag of preferred) {
      if (locales.includes(tag as Locale)) return tag as Locale;
      const base = tag.split("-")[0];
      const match = locales.find((l) => l.startsWith(base + "-"));
      if (match) return match;
    }
  }

  return defaultLocale;
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const localeCookie = cookieStore.get("NEXT_LOCALE")?.value;
  const acceptLang = headerStore.get("accept-language");
  const locale = resolveLocale(localeCookie, acceptLang);

  const messages = locale.startsWith("fr")
    ? frMessages
    : locale.startsWith("es")
      ? esMessages
      : enMessages;

  return { locale, messages };
});
