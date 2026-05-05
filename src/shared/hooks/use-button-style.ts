"use client";

import { useContext } from "react";

import { ButtonStyleContext } from "@/shared/providers/button-style-provider";

export const useButtonStyle = () => {
  const context = useContext(ButtonStyleContext);

  if (!context) {
    throw new Error("useButtonStyle must be used within a ButtonStyleProvider.");
  }

  return context;
};
