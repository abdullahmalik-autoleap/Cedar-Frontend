"use client"; // Client: theme, locale, logout flyout with portal
// File exceeds 200-line guideline: the nested flyout menus and collapsed/expanded
// trigger variants are tightly coupled, so splitting it further would add prop noise.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Globe,
  Layers,
  LogOut,
  Moon,
  Palette,
  Sun,
} from "lucide-react";
import { useTheme } from "@/shared/providers/theme-provider";
import { useLocale, useTranslations } from "next-intl";

import { useButtonStyle } from "@/shared/hooks/use-button-style";
import { useLocation } from "@/shared/providers/location-provider";
import { locales, type Locale } from "@/i18n/config";
import { useBrandContext } from "@/shared/brand/brand-provider";
import { BRANDS, type BrandId, type BrandLabelKey } from "@/shared/brand/brands";

// ── Constants ────────────────────────────────────────

const LOCALE_LABELS: Record<Locale, string> = {
  "en-CA": "EN-CA",
  "fr-CA": "FR-CA",
  "en-US": "EN-US",
  "es-US": "ES-US",
};

const THEME_OPTIONS = [
  { value: "light", icon: Sun, labelKey: "light" },
  { value: "dark", icon: Moon, labelKey: "dark" },
] as const;

const BUTTON_STYLE_OPTIONS = [
  { value: "flat", labelKey: "flat" },
  { value: "3d", labelKey: "3dPop" },
] as const;

interface BrandOption {
  value: BrandId;
  labelKey: BrandLabelKey;
}

const BRAND_OPTIONS: BrandOption[] = [
  { value: "default", labelKey: "default" },
  { value: "big-o", labelKey: "bigO" },
  { value: "midas", labelKey: "midas" },
  { value: "touchette", labelKey: "touchette" },
  { value: "ok-tire", labelKey: "okTire" },
  { value: "napa", labelKey: "napa" },
];

const SHOW_BRAND_PICKER =
  process.env.NEXT_PUBLIC_BRAND_SETTINGS_VISIBLE === "true";

const LOCALE_VALUES: readonly string[] = locales;

type SubMenu = "theme" | "buttonStyle" | "language" | "brand" | null;

// ── Types ────────────────────────────────────────────

interface UserPreferencesMenuProps {
  isCollapsed?: boolean;
}

// ── Component ────────────────────────────────────────

export function UserPreferencesMenu({ isCollapsed }: UserPreferencesMenuProps) {
  const { theme, setTheme } = useTheme();
  const { buttonStyle, setButtonStyle } = useButtonStyle();
  const { brand, override, setOverride, clearOverride } = useBrandContext();
  const { userFullName, userInitials } = useLocation();
  const localeValue = useLocale();
  const locale = isLocale(localeValue) ? localeValue : "en-CA";
  const router = useRouter();
  const t = useTranslations("sidebar");
  const tBrand = useTranslations("brand");
  const [open, setOpen] = useState(false);
  const [subMenu, setSubMenu] = useState<SubMenu>(null);
  const [menuPos, setMenuPos] = useState<{ left: number; bottom: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  const closeAll = useCallback(() => {
    setOpen(false);
    setSubMenu(null);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        portalRef.current?.contains(target)
      )
        return;
      closeAll();
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open, closeAll]);

  function toggleMenu() {
    if (open) {
      closeAll();
      return;
    }
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPos({ left: rect.right + 8, bottom: window.innerHeight - rect.bottom });
    }
    setOpen(true);
  }

  function switchLocale(next: Locale) {
    if (next === locale) {
      closeAll();
      return;
    }
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;SameSite=Lax`;
    closeAll();
    router.refresh();
  }

  function switchTheme(next: string) {
    setTheme(next);
    closeAll();
  }

  function switchButtonStyle(next: "flat" | "3d") {
    setButtonStyle(next);
    closeAll();
  }

  function switchBrand(next: BrandId) {
    setOverride(next);
    closeAll();
  }

  function resetBrand() {
    clearOverride();
    closeAll();
  }

  function handleLogout() {
    closeAll();
    window.location.href = "/";
  }

  const currentThemeLabel = t(theme === "dark" ? "dark" : "light");
  const currentButtonStyleLabel = t(buttonStyle === "3d" ? "3dPop" : "flat");

  const menuItemClass =
    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#1A2234]";

  const subMenuItemBase =
    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors";

  const subMenuItemActive = "text-slate-900 dark:text-slate-100";

  const subMenuItemInactive =
    "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#1A2234]";

  const flyout =
    open && menuPos
      ? createPortal(
          <div
            ref={portalRef}
            className="fixed z-[9999]"
            style={{ left: menuPos.left, bottom: menuPos.bottom }}
          >
            <div className="w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
              <div
                className="relative"
                onMouseEnter={() => setSubMenu("theme")}
                onMouseLeave={() => setSubMenu((s) => (s === "theme" ? null : s))}
              >
                <button
                  onClick={() => setSubMenu((s) => (s === "theme" ? null : "theme"))}
                  className={menuItemClass}
                >
                  <Sun className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="flex-1">{t("theme")}</span>
                  <span
                    suppressHydrationWarning
                    className="text-xs text-slate-400 dark:text-slate-500"
                  >
                    {currentThemeLabel}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </button>

                {subMenu === "theme" && (
                  <div className="absolute bottom-0 left-full pl-2">
                    <div className="w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
                      {THEME_OPTIONS.map((opt) => {
                        const active = theme === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => switchTheme(opt.value)}
                            className={`${subMenuItemBase} ${
                              active ? subMenuItemActive : subMenuItemInactive
                            }`}
                          >
                            <opt.icon className="h-4 w-4 shrink-0" />
                            <span>{t(opt.labelKey)}</span>
                            {active && (
                              <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div
                className="relative"
                onMouseEnter={() => setSubMenu("buttonStyle")}
                onMouseLeave={() => setSubMenu((s) => (s === "buttonStyle" ? null : s))}
              >
                <button
                  onClick={() =>
                    setSubMenu((s) => (s === "buttonStyle" ? null : "buttonStyle"))
                  }
                  className={menuItemClass}
                >
                  <Layers className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="flex-1">{t("buttonStyle")}</span>
                  <span
                    suppressHydrationWarning
                    className="text-xs text-slate-400 dark:text-slate-500"
                  >
                    {currentButtonStyleLabel}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </button>

                {subMenu === "buttonStyle" && (
                  <div className="absolute bottom-0 left-full pl-2">
                    <div className="w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
                      {BUTTON_STYLE_OPTIONS.map((opt) => {
                        const active = buttonStyle === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => switchButtonStyle(opt.value)}
                            className={`${subMenuItemBase} ${
                              active ? subMenuItemActive : subMenuItemInactive
                            }`}
                          >
                            <span>{t(opt.labelKey)}</span>
                            {active && (
                              <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div
                className="relative"
                onMouseEnter={() => setSubMenu("language")}
                onMouseLeave={() => setSubMenu((s) => (s === "language" ? null : s))}
              >
                <button
                  onClick={() =>
                    setSubMenu((s) => (s === "language" ? null : "language"))
                  }
                  className={menuItemClass}
                >
                  <Globe className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="flex-1">{t("language")}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {LOCALE_LABELS[locale]}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </button>

                {subMenu === "language" && (
                  <div className="absolute bottom-0 left-full pl-2">
                    <div className="w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
                      {locales.map((l) => {
                        const active = l === locale;
                        return (
                          <button
                            key={l}
                            onClick={() => switchLocale(l)}
                            className={`${subMenuItemBase} ${
                              active ? subMenuItemActive : subMenuItemInactive
                            }`}
                          >
                            <span>{LOCALE_LABELS[l]}</span>
                            {active && (
                              <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {SHOW_BRAND_PICKER ? (
                <div
                  className="relative"
                  onMouseEnter={() => setSubMenu("brand")}
                  onMouseLeave={() =>
                    setSubMenu((s) => (s === "brand" ? null : s))
                  }
                >
                  <button
                    onClick={() =>
                      setSubMenu((s) => (s === "brand" ? null : "brand"))
                    }
                    className={menuItemClass}
                  >
                    <Palette className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                    <span className="flex-1">{tBrand("label")}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      {tBrand(BRANDS[brand].labelKey)}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>

                  {subMenu === "brand" && (
                    <div className="absolute bottom-0 left-full pl-2">
                      <div className="w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-[#243044] dark:bg-[#111827]">
                        {BRAND_OPTIONS.map((opt) => {
                          const active = override === opt.value;
                          const def = BRANDS[opt.value];
                          return (
                            <button
                              key={opt.value}
                              onClick={() => switchBrand(opt.value)}
                              className={`${subMenuItemBase} ${
                                active ? subMenuItemActive : subMenuItemInactive
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-slate-200 dark:ring-[#243044]"
                                style={{ backgroundColor: def.swatch.primary }}
                              />
                              <span>{tBrand(opt.labelKey)}</span>
                              {active && (
                                <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                              )}
                            </button>
                          );
                        })}
                        <div className="mx-2 my-1 border-t border-slate-200 dark:border-[#243044]" />
                        <button
                          onClick={resetBrand}
                          disabled={override === null}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-400 dark:hover:bg-[#1A2234]"
                        >
                          <span className="flex-1">{tBrand("useFlag")}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              <div className="mx-2 my-1 border-t border-slate-200 dark:border-[#243044]" />

              <button onClick={handleLogout} className={menuItemClass}>
                <LogOut className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                <span className="flex-1">{t("logOut")}</span>
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  if (isCollapsed) {
    return (
      <div className="flex justify-center py-3">
        <button
          ref={triggerRef}
          onClick={toggleMenu}
          className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-slate-50 dark:hover:bg-[#1A2234]"
          title={userFullName ?? "Preferences"}
        >
          <div className="sidebar-user-avatar flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            {userInitials ?? "?"}
          </div>
        </button>
        {flyout}
      </div>
    );
  }

  return (
    <div className="border-t border-slate-200 dark:border-[#243044]">
      <button
        ref={triggerRef}
        onClick={toggleMenu}
        className="flex w-full items-center gap-2.5 px-3 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#1A2234]"
      >
        <div className="sidebar-user-avatar flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
          {userInitials ?? "?"}
        </div>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
          {userFullName ?? "Loading…"}
        </span>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>
      {flyout}
    </div>
  );
}

function isLocale(value: string): value is Locale {
  return LOCALE_VALUES.includes(value);
}
