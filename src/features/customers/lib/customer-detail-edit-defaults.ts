import type {
  CustomerContactRecord,
  CustomerCreateTagSelection,
  CustomerDetail,
} from "../types";

import type { CustomerDetailEditFormValues } from "@/features/customers/lib/customer-detail-edit-schema";

function splitFullName(customer: CustomerDetail): { firstName: string; lastName: string } {
  if (customer.firstName?.trim() || customer.lastName?.trim()) {
    return {
      firstName: customer.firstName?.trim() ?? "",
      lastName: customer.lastName?.trim() ?? "",
    };
  }
  const raw = (customer.fullName || customer.fullNameQBO || "").trim();
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0] ?? "", lastName: "" };
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

function isEmailRow(contactType: string | undefined): boolean {
  return (contactType ?? "").toLowerCase() === "email";
}

function isPhoneRow(contactType: string | undefined): boolean {
  const t = (contactType ?? "").toLowerCase();
  return (
    t === "mobile" ||
    t === "phone" ||
    t === "home" ||
    t === "work" ||
    t === "fax"
  );
}

function pickPrimaryContactValue(
  contacts: CustomerContactRecord | null,
  kind: "email" | "phone",
  fallback: string
): string {
  const rows = contacts?.contactInfo ?? [];
  const filtered =
    kind === "email"
      ? rows.filter((r) => isEmailRow(r.contactType))
      : rows.filter((r) => isPhoneRow(r.contactType));
  const primary = filtered.find((r) => r.isPrimary) ?? filtered[0];
  const raw = kind === "email" ? primary?.value : primary?.value ?? primary?.phoneLabel;
  return (raw ?? fallback).trim();
}

function pickPhoneLabel(contacts: CustomerContactRecord | null): string {
  const rows = contacts?.contactInfo ?? [];
  const phones = rows.filter((r) => isPhoneRow(r.contactType));
  const primary = phones.find((r) => r.isPrimary) ?? phones[0];
  return (primary?.label ?? primary?.phoneLabel ?? "").trim();
}

function tagsFromDetail(customer: CustomerDetail): CustomerCreateTagSelection[] {
  const merged = [...(customer.tags ?? []), ...(customer.customerTags ?? [])];
  const seen = new Set<string>();
  const out: CustomerCreateTagSelection[] = [];
  for (const tag of merged) {
    const id = (tag as { categoryId?: string })?.categoryId ?? tag?._id;
    if (!tag || typeof id !== "string" || typeof tag.name !== "string") continue;
    if (seen.has(id)) continue;
    seen.add(id);
    const colorhex =
      typeof tag.color === "string" && tag.color
        ? tag.color
        : typeof (tag as { colorhex?: string }).colorhex === "string"
          ? (tag as { colorhex: string }).colorhex
          : "#64748B";
    out.push({
      _id: id,
      name: tag.name,
      color: colorhex,
    });
  }
  return out;
}

function emptyAddress(): CustomerDetailEditFormValues["address"] {
  return {
    addLine1: "",
    addLine2: "",
    city: "",
    state: "",
    stateCode: "",
    zip: "",
    country: "",
    streetNumber: "",
    route: "",
  };
}

function readOptionalStringField(source: object, key: string): string {
  if (!(key in source)) return "";
  const value: unknown = (source as Record<string, unknown>)[key];
  return typeof value === "string" ? value : "";
}

function addressFromCustomer(addr: CustomerDetail["address"]): CustomerDetailEditFormValues["address"] {
  if (!addr) return emptyAddress();
  return {
    addLine1: addr.addLine1?.trim() ?? "",
    addLine2: addr.addLine2?.trim() ?? "",
    city: addr.city?.trim() ?? "",
    state: addr.state?.trim() ?? "",
    stateCode: addr.stateCode?.trim() ?? "",
    zip: addr.zip?.trim() ?? "",
    country: addr.country?.trim() ?? "",
    streetNumber: readOptionalStringField(addr, "streetNumber"),
    route: readOptionalStringField(addr, "route"),
  };
}

export function getCustomerDetailEditDefaults(
  customer: CustomerDetail,
  contacts: CustomerContactRecord | null
): CustomerDetailEditFormValues {
  const { firstName, lastName } = splitFullName(customer);
  const preferredLanguage = customer.preferredLanguage === "FR" ? "FR" : "EN";

  return {
    firstName,
    lastName,
    companyName: customer.companyName?.trim() ?? "",
    email: pickPrimaryContactValue(contacts, "email", customer.email ?? ""),
    phone: pickPrimaryContactValue(contacts, "phone", customer.phone ?? ""),
    phoneLabel: pickPhoneLabel(contacts),
    contactOnEmail: customer.contactOnEmail ?? true,
    contactOnPhone: customer.contactOnPhone ?? true,
    notes: customer.notes ?? "",
    preferredLanguage,
    tags: tagsFromDetail(customer),
    address: addressFromCustomer(customer.address),
    businessAddress: addressFromCustomer(customer.businessAddress),
    taxExempt: Boolean(customer.taxExempt),
    isFleetCustomer: Boolean(customer.isFleetCustomer),
    fleetNumber: customer.fleetNumber?.trim() ?? "",
    chargeAccountEnable: Boolean(customer.chargeAccountEnable),
    isActive: customer.isActive,
    creditAmount:
      customer.creditAmount != null && Number.isFinite(customer.creditAmount)
        ? String(customer.creditAmount)
        : "",
  };
}
