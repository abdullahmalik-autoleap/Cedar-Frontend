import type {
  CustomerContactInfoEntry,
  CustomerContactRecord,
  CustomerContactsUpdatePayload,
  CustomerContactUpdateEntry,
  CustomerDetail,
  CustomerUpdateBody,
  CustomerUpdateTagEntry,
} from "../types";

import type { CustomerDetailEditFormValues } from "@/features/customers/lib/customer-detail-edit-schema";

function normalizePhone(value: string): string {
  return value.replace(/\D/g, "");
}

function buildFullName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
}

function isEmailRow(contactType: string | undefined): boolean {
  return (contactType ?? "").toLowerCase() === "email";
}

function isPhoneRow(contactType: string | undefined): boolean {
  const t = (contactType ?? "").toLowerCase();
  return t === "mobile" || t === "phone" || t === "home" || t === "work" || t === "fax";
}

function toContactUpdateEntry(row: CustomerContactInfoEntry): CustomerContactUpdateEntry {
  return {
    contactType: row.contactType ?? "email",
    contactSource: (row.contactSource as string) ?? "",
    label: row.label ?? "",
    value: row.value ?? "",
    isActive: row.isActive ?? true,
    isPrimary: row.isPrimary ?? false,
    isMarketingNotifEnabled: row.isMarketingNotifEnabled ?? false,
    isOperationalNotifEnabled: row.isOperationalNotifEnabled ?? false,
    _id: row._id,
  };
}

/**
 * Build the contacts payload for PUT /contacts/:customerId.
 * Merges the existing contact entries with edited primary email/phone.
 */
export function buildContactsPayload(
  contacts: CustomerContactRecord | null,
  values: CustomerDetailEditFormValues
): CustomerContactsUpdatePayload {
  const normalizedPhone = normalizePhone(values.phone);
  const rows = contacts?.contactInfo ?? [];

  const emailRows = rows.filter((r) => isEmailRow(r.contactType));
  let emails: CustomerContactUpdateEntry[];
  if (emailRows.length > 0) {
    emails = emailRows.map((r) => toContactUpdateEntry(r));
    const primaryIdx = emails.findIndex((e) => e.isPrimary);
    const idx = primaryIdx >= 0 ? primaryIdx : 0;
    const target = emails[idx];
    if (target) {
      emails[idx] = { ...target, value: values.email.trim(), isPrimary: true };
    }
  } else if (values.email.trim().length > 0) {
    emails = [
      {
        contactType: "email",
        contactSource: "",
        label: "",
        value: values.email.trim(),
        isActive: true,
        isPrimary: true,
        isMarketingNotifEnabled: true,
        isOperationalNotifEnabled: true,
      },
    ];
  } else {
    emails = [];
  }

  const phoneRows = rows.filter((r) => isPhoneRow(r.contactType));
  let phones: CustomerContactUpdateEntry[];
  if (phoneRows.length > 0) {
    phones = phoneRows.map((r) => toContactUpdateEntry(r));
    const primaryIdx = phones.findIndex((p) => p.isPrimary);
    const idx = primaryIdx >= 0 ? primaryIdx : 0;
    const target = phones[idx];
    if (target) {
      phones[idx] = {
        ...target,
        value: normalizedPhone,
        label: values.phoneLabel.trim(),
        isPrimary: true,
      };
    }
  } else if (normalizedPhone.length > 0) {
    phones = [
      {
        contactType: "mobile",
        contactSource: "",
        label: values.phoneLabel.trim(),
        value: normalizedPhone,
        isActive: true,
        isPrimary: true,
        isMarketingNotifEnabled: true,
        isOperationalNotifEnabled: true,
      },
    ];
  } else {
    phones = [];
  }

  return { contacts: [...emails, ...phones] };
}

function mapTags(
  selections: CustomerDetailEditFormValues["tags"]
): CustomerUpdateTagEntry[] {
  return selections.map((tag) => ({
    categoryId: tag._id,
    name: tag.name,
    color: tag.color,
  }));
}

/**
 * Build the lean customer update body for PUT /customers/:customerId.
 * Only includes the fields the legacy save sends — no server-computed data.
 */
export function buildCustomerUpdatePayload(
  detail: CustomerDetail,
  values: CustomerDetailEditFormValues
): CustomerUpdateBody {
  const fullName = buildFullName(values.firstName, values.lastName);
  const normalizedPhone = normalizePhone(values.phone);

  return {
    _id: detail._id,
    companyName: values.companyName.trim(),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    fullName: detail.fullName,
    fullNameQBO: fullName,
    contactOnEmail: values.contactOnEmail,
    email: values.email.trim(),
    phone: normalizedPhone,
    contactOnPhone: values.contactOnPhone,
    address: {
      addLine1: values.address.addLine1,
      city: values.address.city,
      state: values.address.state,
      zip: values.address.zip,
      country: values.address.country,
      streetNumber: values.address.streetNumber,
      route: values.address.route,
      stateCode: values.address.stateCode,
    },
    businessAddress: {
      country: values.businessAddress.country,
    },
    isActive: values.isActive,
    chargeAccountEnable: values.chargeAccountEnable,
    isFleetCustomer: values.isFleetCustomer,
    tags: mapTags(values.tags),
    taxExempt: values.taxExempt,
    taxExemptReasonId: values.taxExempt ? (detail.taxExemptReasonId ?? "").trim() : "",
    externalId: detail.externalId ?? "",
    preferredLocation: detail.preferredLocation,
    preferredLanguage: values.preferredLanguage,
    fleetNumber: values.isFleetCustomer ? values.fleetNumber.trim() : "",
  };
}
