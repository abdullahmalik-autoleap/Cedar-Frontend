import type { CreateCustomerPayload } from "../types";

import type { CreateCustomerFormValues } from "./create-customer-schema";

function normalizePhone(value: string): string {
  return value.replace(/\D/g, "");
}

function buildFullName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
}

export function mapCustomerCreatePayload(values: CreateCustomerFormValues): CreateCustomerPayload {
  const normalizedPhone = normalizePhone(values.phone);
  const fullNameQBO = buildFullName(values.firstName, values.lastName);

  const emailContacts =
    values.email.trim().length > 0
      ? [
          {
            contactType: "email",
            label: "",
            value: values.email.trim(),
            isActive: true,
            isPrimary: true,
            isMarketingNotifEnabled: true,
            isOperationalNotifEnabled: true,
          },
        ]
      : [];

  const phoneContacts =
    normalizedPhone.length > 0
      ? [
          {
            contactType: "mobile",
            label: values.phoneLabel.trim(),
            value: normalizedPhone,
            isActive: true,
            isPrimary: true,
            isMarketingNotifEnabled: true,
            isOperationalNotifEnabled: true,
          },
        ]
      : [];

  const selectedTags = values.tags
    .filter(
      (tag, index, list) =>
        list.findIndex((entry) => entry._id === tag._id) === index
    )
    .map((tag) => ({
      _id: tag._id,
      name: tag.name,
      color: tag.color,
      isSyncedWithQBO: tag.isSyncedWithQBO ?? false,
      default: tag.default ?? false,
      type: "customer",
      tagType: "customer",
    }));

  const isFleet = values.customerType === "fleet";

  return {
    firstName: values.firstName.trim(),
    lastName: isFleet ? "" : values.lastName.trim(),
    fullNameQBO,
    isActive: true,
    chargeAccountEnable: true,
    email: values.email.trim(),
    phone: normalizedPhone,
    notes: values.notes,
    taxExempt: false,
    taxExemptReason: { qboId: "" },
    taxExemptReasonId: "",
    contactOnEmail: values.contactOnEmail,
    contactOnPhone: values.contactOnPhone,
    address: {
      addLine1: values.address.addLine1,
      addLine2: values.address.addLine2,
      city: values.address.city,
      state: values.address.state,
      stateCode: values.address.stateCode,
      zip: values.address.zip,
      country: values.address.country,
      streetNumber: values.address.streetNumber,
      route: values.address.route,
    },
    businessAddress: {
      addLine1: "",
      addLine2: "",
      city: "",
      state: "",
      zip: "",
      country: "USA",
      stateCode: "",
    },
    emails: emailContacts,
    phones: phoneContacts,
    tags: selectedTags,
    customerType: isFleet
      ? {
          label: "Fleet",
          name: "Fleet",
          value: "fleet",
          icon: "far fa-cars",
          placeholder: "Fleet",
        }
      : {
          label: "Regular",
          name: "Regular",
          value: "customer",
          icon: "far fa-user",
          placeholder: "Customer",
        },
    companyName: isFleet ? values.firstName.trim() : "",
    isFleetCustomer: isFleet,
    fleetNumber: isFleet ? values.fleetNumber.trim() : "",
    isCreatedFromEstimate: true,
    preferredLanguage: values.preferredLanguage,
  };
}
