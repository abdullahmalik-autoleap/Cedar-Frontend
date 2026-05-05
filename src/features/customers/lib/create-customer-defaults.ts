import type { CreateCustomerFormValues } from "./create-customer-schema";

export function getCreateCustomerDefaultValues(): CreateCustomerFormValues {
  return {
    customerType: "regular",
    firstName: "",
    lastName: "",
    fleetNumber: "",
    email: "",
    phone: "",
    phoneLabel: "",
    contactOnEmail: true,
    contactOnPhone: true,
    notes: "",
    preferredLanguage: "EN",
    tags: [],
    address: {
      addLine1: "",
      addLine2: "",
      city: "",
      state: "",
      stateCode: "",
      zip: "",
      country: "United States",
      streetNumber: "",
      route: "",
    },
  };
}
