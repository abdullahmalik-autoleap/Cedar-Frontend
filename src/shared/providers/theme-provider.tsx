"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

// ── Types ────────────────────────────────────────────

const MEDIA_QUERY = "(prefers-color-scheme: dark)";

interface ThemeContextValue {
  theme: string;
  setTheme: (theme: string) => void;
  resolvedTheme: string;
  themes: string[];
  systemTheme?: string;
  forcedTheme?: string;
}

interface ThemeProviderProps {
  children: React.ReactNode;
  attribute?: string;
  defaultTheme?: string;
  enableSystem?: boolean;
  enableColorScheme?: boolean;
  storageKey?: string;
  forcedTheme?: string;
  themes?: string[];
}

// ── Context ──────────────────────────────────────────

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);


// ── Helpers ──────────────────────────────────────────

const getSystemTheme = () =>
  typeof window !== "undefined" &&
  window.matchMedia(MEDIA_QUERY).matches
    ? "dark"
    : "light";

const isServer = typeof window === "undefined";

// ── Provider ─────────────────────────────────────────

export const ThemeProvider = ({
  children,
  attribute = "class",
  defaultTheme = "light",
  enableSystem = false,
  enableColorScheme = true,
  storageKey = "theme",
  forcedTheme,
  themes = ["light", "dark"],
}: ThemeProviderProps) => {
  const [theme, setThemeRaw] = useState(() => {
    if (isServer) return defaultTheme;
    try {
      return localStorage.getItem(storageKey) || defaultTheme;
    } catch {
      return defaultTheme;
    }
  });

  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme =
    forcedTheme ?? (theme === "system" ? systemTheme : theme);

  const applyTheme = useCallback(
    (resolved: string) => {
      const el = document.documentElement;
      if (attribute === "class") {
        el.classList.remove("light", "dark");
        el.classList.add(resolved);
      } else {
        el.setAttribute(attribute, resolved);
      }
      if (enableColorScheme) {
        el.style.colorScheme = resolved;
      }
    },
    [attribute, enableColorScheme],
  );

  const setTheme = useCallback(
    (value: string) => {
      setThemeRaw(value);
      try {
        localStorage.setItem(storageKey, value);
      } catch {
        /* storage unavailable */
      }
    },
    [storageKey],
  );

  useEffect(() => {
    if (!enableSystem) return;
    const mql = window.matchMedia(MEDIA_QUERY);
    const handler = (e: MediaQueryListEvent) =>
      setSystemTheme(e.matches ? "dark" : "light");
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [enableSystem]);

  useEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme, applyTheme]);

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === storageKey) {
        setThemeRaw(e.newValue || defaultTheme);
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [storageKey, defaultTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      resolvedTheme,
      themes: enableSystem ? [...themes, "system"] : themes,
      systemTheme: enableSystem ? systemTheme : undefined,
      forcedTheme,
    }),
    [theme, setTheme, resolvedTheme, enableSystem, themes, systemTheme, forcedTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// ── Hook ─────────────────────────────────────────────

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: "light",
      setTheme: () => {},
      resolvedTheme: "light",
      themes: ["light", "dark"],
    };
  }
  return ctx;
};
