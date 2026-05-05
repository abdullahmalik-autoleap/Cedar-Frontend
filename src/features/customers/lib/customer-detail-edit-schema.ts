import { z } from "zod";

import { customerCreateTagSchema } from "@/features/customers/lib/create-customer-schema";

const optionalEmailSchema = z.union([z.literal(""), z.string().email()]);

const optionalPhoneSchema = z.union([
  z.literal(""),
  z
    .string()
    .regex(/^[0-9()+\-\s.]{7,20}$/, "invalidPhone"),
]);

const addressSchema = z.object({
  addLine1: z.string().trim(),
  addLine2: z.string().trim(),
  city: z.string().trim(),
  state: z.string().trim(),
  stateCode: z.string().trim(),
  zip: z.string().trim(),
  country: z.string().trim(),
  streetNumber: z.string().trim(),
  route: z.string().trim(),
});

export const customerDetailEditFormSchema = z.object({
  firstName: z.string().trim().min(1, "firstNameRequired"),
  lastName: z.string().trim().min(1, "lastNameRequired"),
  companyName: z.string(),
  email: optionalEmailSchema,
  phone: optionalPhoneSchema,
  phoneLabel: z.string().trim(),
  contactOnEmail: z.boolean(),
  contactOnPhone: z.boolean(),
  notes: z.string(),
  preferredLanguage: z.enum(["EN", "FR"]),
  tags: z.array(customerCreateTagSchema),
  address: addressSchema,
  businessAddress: addressSchema,
  taxExempt: z.boolean(),
  isFleetCustomer: z.boolean(),
  fleetNumber: z.string().trim(),
  chargeAccountEnable: z.boolean(),
  isActive: z.boolean(),
  creditAmount: z
    .string()
    .refine(
      (value) => value.trim() === "" || /^-?\d+(\.\d+)?$/.test(value.trim()),
      "creditInvalid"
    ),
});

export type CustomerDetailEditFormValues = z.infer<typeof customerDetailEditFormSchema>;
