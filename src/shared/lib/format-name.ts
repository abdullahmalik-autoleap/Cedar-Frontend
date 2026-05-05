interface CustomerNameLike {
  fullName?: string;
  displayName?: string;
  companyName?: string;
}

export function formatCustomerName(customer: CustomerNameLike | null | undefined): string {
  if (!customer) return "";
  if (customer.fullName && customer.fullName.trim().length > 0) return customer.fullName.trim();
  if (customer.displayName && customer.displayName.trim().length > 0) return customer.displayName.trim();
  return customer.companyName?.trim() ?? "";
}
