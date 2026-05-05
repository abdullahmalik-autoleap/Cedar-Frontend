import type { CustomerSearchResult, ReviewRecipient } from "@/features/reviews/types";

export interface ReminderState {
  expanded: boolean;
  message: string;
  day: number;
  time: string;
  label: string;
}

export const DEFAULT_REMINDERS: ReminderState[] = [
  { expanded: false, message: "", day: 1, time: "", label: "next day" },
  { expanded: false, message: "", day: 4, time: "", label: "4 days" },
];

export function buildRecipients(
  customer: CustomerSearchResult,
  includeEmail: boolean,
  includeSms: boolean
): ReviewRecipient[] {
  const contactInfo = customer.contactId?.contactInfo ?? [];
  return contactInfo
    .filter((c) => {
      if (!c.isActive) return false;
      if (c.contactType === "email") return includeEmail;
      if (c.contactType === "mobile" || c.contactType === "phone") return includeSms;
      return false;
    })
    .map((c) => ({
      type: (c.contactType === "email" ? "email" : "sms") as "email" | "sms",
      value: c.value,
      recipientId: customer.contactId?._id ?? "",
      isMarketingNotifEnabled: c.isMarketingNotifEnabled,
      isOperationalNotifEnabled: c.isOperationalNotifEnabled,
    }));
}

export function getContactDisplay(
  customer: CustomerSearchResult | null,
  type: "email" | "phone",
  noLabel: string
): string {
  if (!customer) return noLabel;
  const contactInfo = customer.contactId?.contactInfo ?? [];
  if (type === "email") {
    const found = contactInfo.find((c) => c.contactType === "email" && c.isActive);
    return found?.value ?? customer.email ?? noLabel;
  }
  const found = contactInfo.find(
    (c) => (c.contactType === "mobile" || c.contactType === "phone") && c.isActive
  );
  return found?.value ?? customer.phone ?? noLabel;
}

export function buildDefaultReminderMessage(shopName: string, customerFirstName: string): string {
  const name = shopName || "your shop";
  const firstName = customerFirstName || "[customer_first_name]";
  return `Hi ${firstName},\n\nJust a reminder that you can still leave a review for ${name} at the link below.\n\nReviews help us understand how we're doing and let us know how to make your future experiences at ${name} better. We appreciate you taking the time to share your experiences with us!`;
}
