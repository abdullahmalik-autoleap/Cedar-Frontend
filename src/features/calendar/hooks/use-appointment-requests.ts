"use client";

import { useCallback, useState } from "react";

import { logCalendarScopeDebug } from "@/features/calendar/lib/calendar-shop-scope";

import type { AppointmentRequestGroup } from "../types";
import { MOCK_APPOINTMENT_REQUEST_GROUPS } from "../lib/mock-data";

interface UseAppointmentRequestsOptions {
  selectedCompanyId: string | null;
  selectedShopId: string | null;
  locationLoading: boolean;
  requestTab: "pending" | "declined";
}

export function useAppointmentRequests({
  selectedCompanyId,
  selectedShopId,
  locationLoading,
  requestTab,
}: UseAppointmentRequestsOptions) {
  const [debouncedRequestSearch, setDebouncedRequestSearch] = useState("");

  const appointmentRequests: AppointmentRequestGroup[] =
    locationLoading || selectedShopId == null
      ? []
      : MOCK_APPOINTMENT_REQUEST_GROUPS.filter((group) =>
          requestTab === "pending"
            ? group.records.some((r) => r.status === "requested")
            : group.records.some((r) => r.status === "declined")
        );

  const reqTotal = appointmentRequests.reduce(
    (sum, g) => sum + g.records.length,
    0
  );

  const pendingCount = MOCK_APPOINTMENT_REQUEST_GROUPS.reduce(
    (sum, g) => sum + g.records.filter((r) => r.status === "requested").length,
    0
  );

  const invalidateRequests = useCallback(() => {
    // no-op in mock mode
  }, []);

  const handleRequestSearchChange = useCallback((_value: string) => {
    // no-op in mock mode
  }, []);

  const handleAcceptRequest = useCallback(async (_id: string) => {
    // no-op in mock mode
  }, []);

  const handleDeclineRequest = useCallback(async (_id: string) => {
    // no-op in mock mode
  }, []);

  const handleRestoreRequest = useCallback(async (_id: string) => {
    // no-op in mock mode
  }, []);

  return {
    appointmentRequests,
    requestsLoading: false,
    requestsError: false,
    refetchRequests: async () => ({ data: appointmentRequests }),
    handleRequestSearchChange,
    handleAcceptRequest,
    handleDeclineRequest,
    handleRestoreRequest,
    pendingCount,
  };
}
