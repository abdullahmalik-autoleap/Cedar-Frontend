import type { CustomerContactInfo, CustomerSearchResult } from "../types";

export function getActiveMobileContacts(customer: CustomerSearchResult): CustomerContactInfo[] {
  return (
    customer.contactId?.contactInfo.filter(
      (info) => (info.contactType === "mobile" || info.contactType === "phone") && info.isActive
    ) ?? []
  );
}

export function pickPrimaryMobile(customer: CustomerSearchResult): CustomerContactInfo | null {
  const mobiles = getActiveMobileContacts(customer);
  return mobiles.find((contact) => contact.isPrimary) ?? mobiles[0] ?? null;
}
