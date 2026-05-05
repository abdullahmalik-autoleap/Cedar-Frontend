"use client";

import { useCallback, useRef, useState } from "react";

import type { MileageRequiredResponse } from "../../types";

export interface VehicleInfoGate {
  gateOpen: boolean;
  gateData: MileageRequiredResponse | null;
  isSaving: boolean;
  openGate: (data: MileageRequiredResponse, retryAction: () => void) => void;
  closeGate: () => void;
  handleSave: (vin: string, mileage: string) => void;
}

export function useVehicleInfoGate(_estimateId: string): VehicleInfoGate {
  const [gateData, setGateData] = useState<MileageRequiredResponse | null>(null);
  const retryRef = useRef<(() => void) | null>(null);

  const openGate = useCallback(
    (data: MileageRequiredResponse, retryAction: () => void) => {
      retryRef.current = retryAction;
      setGateData(data);
    },
    [],
  );

  const closeGate = useCallback(() => {
    retryRef.current = null;
    setGateData(null);
  }, []);

  const handleSave = useCallback(
    (_vin: string, _mileage: string) => {
      const retry = retryRef.current;
      closeGate();
      retry?.();
    },
    [closeGate],
  );

  return {
    gateOpen: gateData != null,
    gateData,
    isSaving: false,
    openGate,
    closeGate,
    handleSave,
  };
}
