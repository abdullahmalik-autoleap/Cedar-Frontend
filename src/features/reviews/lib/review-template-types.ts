import type { ReviewTemplateTypeCode } from "@/features/reviews/types";

/** Types passed to PUT /templates/type for review-related templates (matches legacy SPA). */
export const REVIEW_TEMPLATE_TYPES: ReviewTemplateTypeCode[] = [
  "RECEIPT",
  "REVIEW",
  "RECEIPT_REVIEW",
  "REVIEW_REQUEST",
  "REVIEW_REMINDER",
  "INVOICE_REVIEW",
  "INVOICE",
  "RECEIPT_REVIEW_GOOGLE",
  "REVIEW_REMINDER_GOOGLE",
  "REVIEW_REQUEST_GOOGLE",
  "INVOICE_REVIEW_GOOGLE",
];
