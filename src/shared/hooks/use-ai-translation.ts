"use client";

import { useState } from "react";

export type TranslationLanguage = "en" | "fr" | "es";

interface TranslateRequest {
  text: string;
  from: TranslationLanguage;
  to: TranslationLanguage;
}

export const useAiTranslation = () => {
  const [isTranslating] = useState(false);
  const [error] = useState<string | null>(null);

  const translate = async ({ text, from, to }: TranslateRequest): Promise<string> => {
    if (from === to) return text;
    return `[${to.toUpperCase()}] ${text}`;
  };

  return {
    translate,
    isTranslating,
    error,
  };
};
