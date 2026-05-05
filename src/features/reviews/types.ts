/**
 * Reviews feature — all types.
 *
 * API-contract types inlined so the feature is self-contained.
 */

// ── API-contract types (inlined) ─────────────────────

export interface ContactInfo {
  contactType: "email" | "mobile" | "phone";
  value: string;
  isActive: boolean;
  isMarketingNotifEnabled: boolean;
  isOperationalNotifEnabled: boolean;
}

export interface CustomerSearchResult {
  _id: string;
  fullName: string;
  email?: string;
  phone?: string;
  phone2?: string;
  companyName?: string;
  isFleetCustomer?: boolean;
  preferredLanguage?: string;
  contactId?: {
    _id: string;
    contactInfo: ContactInfo[];
  };
}

export interface ReviewRecipient {
  type: "email" | "sms";
  value: string;
  recipientId: string;
  isMarketingNotifEnabled: boolean;
  isOperationalNotifEnabled: boolean;
}

export interface ReviewReminderPayload {
  message: string;
  day: number;
  time: string;
  primary: boolean;
  label: string;
}

export interface ReviewTotal {
  totalReviews: number;
  totalRating: number;
  "1": number;
  "2": number;
  "3": number;
  "4": number;
  "5": number;
}

export interface ReviewEntry {
  _id: string;
  customerName: string;
  rating: number;
  date: string;
  orderCode: string;
  comment?: string;
}

export type ReviewTemplateTypeCode =
  | "RECEIPT"
  | "REVIEW"
  | "RECEIPT_REVIEW"
  | "REVIEW_REQUEST"
  | "REVIEW_REMINDER"
  | "INVOICE_REVIEW"
  | "INVOICE"
  | "RECEIPT_REVIEW_GOOGLE"
  | "REVIEW_REMINDER_GOOGLE"
  | "REVIEW_REQUEST_GOOGLE"
  | "INVOICE_REVIEW_GOOGLE";

export interface ReviewGoogleReviewNested {
  GRL?: string;
  review?: boolean;
  reviewReminder?: boolean;
  autoleapRatingReview?: boolean;
  manualReviewRequest?: boolean;
  minRating?: number;
  appreciationNote?: string;
  appreciationDialogNote?: string | null;
  reminders?: Array<{
    message?: string;
    day?: number;
    time?: string;
    primary?: boolean;
  }>;
}

export interface ReviewTemplateEntry {
  _id: string;
  type?: string;
  name?: string;
  subject?: string;
}

export interface ReviewConfigurationResponse {
  review?: {
    googleReview?: ReviewGoogleReviewNested;
  };
  template?: ReviewTemplateEntry;
  reminderTemplate?: ReviewTemplateEntry;
  googleReviewTemplate?: ReviewTemplateEntry;
}

export interface ReviewConfigurationUpdateBody {
  GRL: string;
  review: boolean;
  reviewReminder: boolean;
  autoleapRatingReview: boolean;
  manualReviewRequest: boolean;
  minRating: number;
  reminders: Array<{
    message: string;
    day: number;
    time: string;
    primary: boolean;
  }>;
}

export interface PutTemplatesByTypeBody {
  type: ReviewTemplateTypeCode[];
  language: string;
}

export interface SendReviewRequestPayload {
  subject: string;
  contents: string;
  smsContents: string;
  isEmail: boolean;
  isSMS: boolean;
  manualReviewRequest: boolean;
  autoleapRatingReview: boolean;
  minRating: number;
  reviewReminder: boolean;
  receiptAttach: boolean;
  invoiceAttach: boolean;
  reviewAttach: boolean;
  reminders: ReviewReminderPayload[];
  appreciationDialogNote: string | null;
  GRL: string;
  recipients: ReviewRecipient[];
  reminderRecipients: ReviewRecipient[];
  customer: {
    customerId: string;
    fullName: string;
    email: string;
    companyName: string;
    isFleetCustomer: boolean;
    phone: string;
    phone2: string;
  };
}

export interface CustomerSearchResponse {
  customers: CustomerSearchResult[];
}

// ── UI-layer types ───────────────────────────────────

export type ReviewSource = "internal" | "google";

export interface ReviewTableRow extends ReviewEntry {
  source: ReviewSource;
}

export type ReviewSortField = "customer" | "rating" | "date" | "orderCode" | "source";
