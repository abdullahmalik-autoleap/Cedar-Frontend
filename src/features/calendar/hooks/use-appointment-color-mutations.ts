"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { AppointmentColorMutationBody } from "../types";

export function useAppointmentColorMutations(
  _companyId: string | null,
  _shopId: string | null
) {
  const t = useTranslations("calendar.createAppointment.colors");

  const [updatePending, setUpdatePending] = useState(false);
  const [createPending, setCreatePending] = useState(false);

  const updateMutation = {
    mutate: useCallback(
      (
        _input: {
          colorId: string;
          oldColor: string;
          body: AppointmentColorMutationBody;
        },
        options?: { onSuccess?: () => void; onError?: () => void }
      ) => {
        setUpdatePending(true);
        setTimeout(() => {
          setUpdatePending(false);
          toast.success(t("toastUpdated"));
          options?.onSuccess?.();
        }, 300);
      },
      [t]
    ),
    isPending: updatePending,
    isError: false,
  };

  const createMutation = {
    mutate: useCallback(
      (
        _body: AppointmentColorMutationBody,
        options?: { onSuccess?: () => void; onError?: () => void }
      ) => {
        setCreatePending(true);
        setTimeout(() => {
          setCreatePending(false);
          toast.success(t("toastCreated"));
          options?.onSuccess?.();
        }, 300);
      },
      [t]
    ),
    isPending: createPending,
    isError: false,
  };

  return { updateMutation, createMutation };
}
