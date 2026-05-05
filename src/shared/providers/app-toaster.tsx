"use client";

import { useTheme } from "@/shared/providers/theme-provider";
import { Toaster } from "sonner";

/**
 * Global toast host; place once under ThemeProvider. Uses resolved theme for Sonner styling.
 */
export function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="bottom-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        classNames: {
          toast: "text-sm shadow-lg",
        },
      }}
    />
  );
}
