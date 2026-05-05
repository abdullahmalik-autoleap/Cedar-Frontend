"use client";

import { createContext, useEffect, useMemo, useState } from "react";

const BUTTON_STYLE_STORAGE_KEY = "autoleap-button-style";

export const BUTTON_STYLE = {
  FLAT: "flat",
  THREE_D: "3d",
} as const;

export type ButtonStyle = (typeof BUTTON_STYLE)[keyof typeof BUTTON_STYLE];

interface ButtonStyleContextValue {
  buttonStyle: ButtonStyle;
  setButtonStyle: (style: ButtonStyle) => void;
}

export const ButtonStyleContext = createContext<ButtonStyleContextValue | null>(null);

/**
 * Sentinel context value that forces the 3D button appearance regardless of
 * the user's global preference. Use when a specific surface (e.g. a send-SMS
 * CTA) should always render in 3D to match a design spec. Pair with
 * `<ButtonStyleContext.Provider value={FORCE_3D_BUTTON_STYLE}>...</ButtonStyleContext.Provider>`.
 */
export const FORCE_3D_BUTTON_STYLE: ButtonStyleContextValue = {
  buttonStyle: BUTTON_STYLE.THREE_D,
  setButtonStyle: () => {},
};

interface ButtonStyleProviderProps {
  children: React.ReactNode;
}

export const ButtonStyleProvider = ({ children }: ButtonStyleProviderProps) => {
  const [buttonStyle, setButtonStyle] = useState<ButtonStyle>(BUTTON_STYLE.FLAT);

  useEffect(() => {
    const saved = window.localStorage.getItem(BUTTON_STYLE_STORAGE_KEY);
    if (saved === BUTTON_STYLE.FLAT || saved === BUTTON_STYLE.THREE_D) {
      setButtonStyle(saved);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(BUTTON_STYLE_STORAGE_KEY, buttonStyle);
    document.documentElement.setAttribute("data-button-style", buttonStyle);
  }, [buttonStyle]);

  const value = useMemo(
    () => ({
      buttonStyle,
      setButtonStyle,
    }),
    [buttonStyle],
  );

  return <ButtonStyleContext.Provider value={value}>{children}</ButtonStyleContext.Provider>;
};
