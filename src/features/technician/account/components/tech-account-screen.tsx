"use client"; // Client: uses hooks for profile editing, theme/locale toggling, logout

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  Moon,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";
import { textStyle } from "@/shared/lib/design-tokens";
import { useTheme } from "@/shared/providers/theme-provider";
import { locales, type Locale } from "@/i18n/config";

import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import {
  useUpdateTechPreferences,
  useUploadProfilePhoto,
} from "../hooks/use-tech-account";
import { ModeSwitcher } from "../../shell/components/mode-switcher";

// ── Constants ────────────────────────────────────────

const LOCALE_LABELS: Record<Locale, string> = {
  "en-CA": "EN",
  "fr-CA": "FR",
  "en-US": "EN-US",
  "es-US": "ES-US",
};

// ── Component ────────────────────────────────────────

export const TechAccountScreen = () => {
  const t = useTranslations("techAccount");
  const tNav = useTranslations("techNav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { employee, techId, isLoading: identityLoading } = useTechIdentity();
  const updatePrefs = useUpdateTechPreferences();
  const uploadPhoto = useUploadProfilePhoto();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState<string | null>(null);
  const [lastName, setLastName] = useState<string | null>(null);
  const [hasAudible, setHasAudible] = useState<boolean | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const displayFirst = firstName ?? employee?.firstName ?? "";
  const displayLast = lastName ?? employee?.lastName ?? "";
  const displayAudible = hasAudible ?? employee?.hasAudibleNotifications ?? true;
  const displayImage = imageUrl ?? employee?.image ?? undefined;
  const initials = employee?.initials ?? "?";

  const hasChanges =
    (firstName !== null && firstName !== employee?.firstName) ||
    (lastName !== null && lastName !== employee?.lastName) ||
    (hasAudible !== null && hasAudible !== employee?.hasAudibleNotifications);

  const savePrefs = useCallback(async (overrides?: { image?: string }) => {
    if (!techId || !employee) return;
    const img = overrides?.image !== undefined ? overrides.image : (displayImage ?? "");
    await updatePrefs.mutateAsync({
      firstName: displayFirst,
      lastName: displayLast,
      userId: employee.partnerId,
      hasAudibleNotifications: displayAudible,
      image: img,
      preferredLanguage: employee.preferredLanguage,
    });
    setFirstName(null);
    setLastName(null);
    setHasAudible(null);
    setImageUrl(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [techId, employee, displayFirst, displayLast, displayAudible, displayImage, updatePrefs]);

  const handlePhotoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !techId || !employee) return;
    const result = await uploadPhoto.mutateAsync(file);
    setImageUrl(result.url);
    if (fileInputRef.current) fileInputRef.current.value = "";
    await updatePrefs.mutateAsync({
      firstName: employee.firstName,
      lastName: employee.lastName,
      userId: employee.partnerId,
      hasAudibleNotifications: employee.hasAudibleNotifications,
      image: result.url,
      preferredLanguage: employee.preferredLanguage,
    });
    setImageUrl(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [uploadPhoto, updatePrefs, techId, employee]);

  const handleRemovePhoto = useCallback(async () => {
    if (!techId || !employee) return;
    setImageUrl("");
    await updatePrefs.mutateAsync({
      firstName: employee.firstName,
      lastName: employee.lastName,
      userId: employee.partnerId,
      hasAudibleNotifications: employee.hasAudibleNotifications,
      image: "",
      preferredLanguage: employee.preferredLanguage,
    });
    setImageUrl(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [updatePrefs, techId, employee]);

  function switchLocale(next: Locale) {
    if (next === locale) return;
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;SameSite=Lax`;
    router.refresh();
  }

  function handleLogout() {
    window.location.href = "/";
  }

  if (identityLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <h1 className={cn(textStyle.h2, "mb-6 text-slate-900")}>{t("title")}</h1>

      {/* ── Profile header ── */}
      <section className="mb-6 flex flex-col items-center">
        <div className="group relative">
          {displayImage ? (
            <Image
              src={displayImage}
              alt={`${displayFirst} ${displayLast}`}
              width={80}
              height={80}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-100 text-xl font-semibold text-teal-700">
              {initials}
            </div>
          )}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-teal-700 text-white shadow-sm transition-colors hover:bg-teal-800"
            aria-label={t("uploadPhoto")}
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </div>
        {uploadPhoto.isPending && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <Loader2 className="h-3 w-3 animate-spin" />
            {t("uploading")}
          </div>
        )}
        {displayImage && (
          <button
            onClick={handleRemovePhoto}
            className="mt-2 flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3 w-3" strokeWidth={1.5} />
            {t("removePhoto")}
          </button>
        )}
        <p className={cn(textStyle.h3, "mt-3 text-slate-900")}>
          {displayFirst} {displayLast}
        </p>
        {employee?.role && (
          <span className="mt-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
            {employee.role}
          </span>
        )}
      </section>

      {/* ── Personal info ── */}
      <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
        <h3 className={cn(textStyle.bodyMedium, "mb-3 text-slate-900")}>{t("personalInfo")}</h3>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">{t("firstName")}</label>
            <input
              type="text"
              value={displayFirst}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 shadow-xs transition-colors focus:border-teal-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">{t("lastName")}</label>
            <input
              type="text"
              value={displayLast}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 shadow-xs transition-colors focus:border-teal-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">{t("email")}</label>
            <p className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-slate-400">
              {employee?.email ?? "—"}
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">{t("phone")}</label>
            <p className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-slate-400">
              {employee?.phone ?? "—"}
            </p>
          </div>
        </div>
      </section>

      {/* ── Preferences ── */}
      <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
        <h3 className={cn(textStyle.bodyMedium, "mb-3 text-slate-900")}>{t("preferences")}</h3>

        {/* Notifications toggle */}
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2.5">
            {displayAudible ? (
              <Volume2 className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
            )}
            <span className="text-sm text-slate-700">{t("audibleNotifications")}</span>
          </div>
          <button
            onClick={() => setHasAudible(!displayAudible)}
            role="switch"
            aria-checked={displayAudible}
            className={cn(
              "relative h-6 w-11 rounded-full transition-colors",
              displayAudible ? "bg-teal-700" : "bg-slate-300"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                displayAudible && "translate-x-5"
              )}
            />
          </button>
        </div>

        {/* Language */}
        <div className="flex items-center justify-between border-t border-slate-100 py-3">
          <div className="flex items-center gap-2.5">
            <Globe className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
            <span className="text-sm text-slate-700">{t("language")}</span>
          </div>
          <div className="flex gap-1 rounded-full border border-slate-200 p-0.5">
            {locales.map((l) => (
              <button
                key={l}
                onClick={() => switchLocale(l)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  l === locale
                    ? "bg-teal-700 text-white"
                    : "text-slate-500 hover:text-slate-700"
                )}
              >
                {LOCALE_LABELS[l]}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="flex items-center justify-between border-t border-slate-100 py-3">
          <div className="flex items-center gap-2.5">
            {theme === "dark" ? (
              <Moon className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
            ) : (
              <Sun className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
            )}
            <span className="text-sm text-slate-700">{t("theme")}</span>
          </div>
          <div className="flex gap-1 rounded-full border border-slate-200 p-0.5">
            <button
              onClick={() => setTheme("light")}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                theme !== "dark"
                  ? "bg-teal-700 text-white"
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Sun className="h-3 w-3" strokeWidth={1.5} />
              {t("lightMode")}
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                theme === "dark"
                  ? "bg-teal-700 text-white"
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Moon className="h-3 w-3" strokeWidth={1.5} />
              {t("darkMode")}
            </button>
          </div>
        </div>
      </section>

      {/* ── Save button (visible when changes exist) ── */}
      {hasChanges && (
        <button
          onClick={() => savePrefs()}
          disabled={updatePrefs.isPending}
          className="mb-6 flex w-full items-center justify-center gap-2 rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 disabled:opacity-50"
        >
          {updatePrefs.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              {t("saving")}
            </>
          ) : (
            t("save")
          )}
        </button>
      )}
      {saved && (
        <div className="mb-6 flex items-center justify-center gap-1.5 text-sm font-medium text-green-700">
          <Check className="h-4 w-4" strokeWidth={1.5} />
          {t("saveSuccess")}
        </div>
      )}

      {/* ── Change password (placeholder) ── */}
      <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
        <button
          onClick={() => {/* placeholder */}}
          className="flex w-full items-center gap-2.5 text-sm text-slate-700"
          disabled
        >
          <KeyRound className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
          <span className="flex-1 text-left">{t("changePassword")}</span>
          <span className="text-xs text-slate-400">{t("comingSoon")}</span>
        </button>
      </section>

      {/* ── Mode switcher ── */}
      <section className="mb-6 rounded-lg border border-slate-200 bg-white">
        <ModeSwitcher />
      </section>

      {/* ── Log out ── */}
      <button
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" strokeWidth={1.5} />
        {tNav("logOut")}
      </button>
    </div>
  );
};
