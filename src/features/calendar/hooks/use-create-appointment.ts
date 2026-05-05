"use client";

import { useCallback, useState } from "react";

import type {
  AppointmentCreateInitResponse,
  AppointmentCreatePayload,
} from "../types";
import { MOCK_APPOINTMENT_CREATE_INIT } from "../lib/mock-data";

export function useAppointmentCreateInit(
  _companyId: string | null,
  _shopId: string | null,
  locationLoading: boolean
) {
  return {
    data: locationLoading ? undefined : MOCK_APPOINTMENT_CREATE_INIT,
    isLoading: locationLoading,
    error: null as Error | null,
    isError: false,
    isSuccess: !locationLoading,
    refetch: async () => ({ data: MOCK_APPOINTMENT_CREATE_INIT }),
  };
}

export function useCreateAppointmentMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  const [isPending, setIsPending] = useState(false);
  const [isError, setIsError] = useState(false);

  const mutate = useCallback(
    (
      _body: AppointmentCreatePayload,
      options?: {
        onSuccess?: (data: { _id: string; title: string; startDateTime: string; endDateTime: string }) => void;
        onError?: (error: Error) => void;
      }
    ) => {
      setIsPending(true);
      setIsError(false);
      setTimeout(() => {
        setIsPending(false);
        options?.onSuccess?.({
          _id: `mock-appt-${Date.now()}`,
          title: _body.title,
          startDateTime: _body.startDateTime,
          endDateTime: _body.endDateTime,
        });
      }, 500);
    },
    []
  );

  return { mutate, isPending, isError, error: null };
}

export function useUpdateAppointmentMutation(
  _companyId: string | null,
  _shopId: string | null
) {
  const [isPending, setIsPending] = useState(false);
  const [isError, setIsError] = useState(false);

  const mutate = useCallback(
    (
      _params: { appointmentId: string; body: AppointmentCreatePayload },
      options?: {
        onSuccess?: () => void;
        onError?: (error: Error) => void;
      }
    ) => {
      setIsPending(true);
      setIsError(false);
      setTimeout(() => {
        setIsPending(false);
        options?.onSuccess?.();
      }, 500);
    },
    []
  );

  return { mutate, isPending, isError, error: null };
}
