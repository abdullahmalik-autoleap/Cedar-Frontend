export type PaymentState = "unpaid" | "partial" | "paid";

export function derivePaymentState(
  isPaidFull: boolean | undefined,
  isPaidPartial: boolean | undefined
): PaymentState {
  if (isPaidFull) return "paid";
  if (isPaidPartial) return "partial";
  return "unpaid";
}
