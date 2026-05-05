"use client";

import { useCallback, useEffect } from "react";

import { PaymentModal } from "./payment/payment-modal";

interface AddPaymentDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AddPaymentDialog({ open, onClose }: AddPaymentDialogProps) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, handleKey]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        aria-hidden
        onClick={onClose}
      />
      <div className="relative w-full max-w-[860px]">
        <PaymentModal onClose={onClose} />
      </div>
    </div>
  );
}
