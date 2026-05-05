"use client";

import { useCallback } from "react";

interface UpdateTechPreferencesBody {
  preferredLanguage?: string;
  hasAudibleNotifications?: boolean;
}

export function useUpdateTechPreferences() {
  const mutate = useCallback((_body: UpdateTechPreferencesBody) => {}, []);
  return {
    mutate,
    mutateAsync: async (_body: UpdateTechPreferencesBody) => {},
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}

export function useUploadProfilePhoto() {
  const mutate = useCallback((_file: File) => {}, []);
  return {
    mutate,
    mutateAsync: async (_file: File) => ({ url: "" }),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    data: undefined,
    reset: () => {},
  };
}
