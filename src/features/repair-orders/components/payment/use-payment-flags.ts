/**
 * Hardcoded feature-flag defaults for the Payment modal mockup phase.
 * Replace with real tenant/user context when backend is wired.
 */
export interface PaymentFlags {
  /** When true, the finalization flow is available (AR / 3rd Party post-payment routing). */
  finalizationEnabled: boolean;
  /** When true, the live GlobalPay card-swipe/keyed flow is available. */
  globalPayEnabled: boolean;
  /** When true, the advisor can open new AR charge accounts for customers. */
  canOpenArAccount: boolean;
  /** When true, the tenant's default AR credit limit is "Unlimited". */
  arDefaultCreditIsUnlimited: boolean;
  /** When true, the customer already has a charge account (skips AR creation sub-flow). */
  customerHasChargeAccount: boolean;
}

export function usePaymentFlags(): PaymentFlags {
  return {
    finalizationEnabled: false,
    globalPayEnabled: true,
    canOpenArAccount: true,
    arDefaultCreditIsUnlimited: false,
    customerHasChargeAccount: false,
  };
}
