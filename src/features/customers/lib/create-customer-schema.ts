import { z } from "zod";

const optionalEmailSchema = z.union([z.literal(""), z.string().email()]);
const optionalPhoneSchema = z.union([
  z.literal(""),
  z
    .string()
    .regex(/^[0-9()+\-\s.]{7,20}$/, "invalidPhone"),
]);

export const customerCreateTagSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  color: z.string().min(1),
  isSyncedWithQBO: z.boolean().optional(),
  default: z.boolean().optional(),
  type: z.string().optional(),
});

export const createCustomerFormSchema = z
  .object({
    customerType: z.enum(["regular", "fleet"]),
    firstName: z.string().trim().min(1, "firstNameRequired"),
    lastName: z.string().trim(),
    fleetNumber: z.string().trim(),
    email: optionalEmailSchema,
    phone: optionalPhoneSchema,
    phoneLabel: z.string().trim(),
    contactOnEmail: z.boolean(),
    contactOnPhone: z.boolean(),
    notes: z.string(),
    preferredLanguage: z.enum(["EN", "FR"]),
    tags: z.array(customerCreateTagSchema),
    address: z.object({
      addLine1: z.string().trim(),
      addLine2: z.string().trim(),
      city: z.string().trim(),
      state: z.string().trim(),
      stateCode: z.string().trim(),
      zip: z.string().trim(),
      country: z.string().trim(),
      streetNumber: z.string().trim(),
      route: z.string().trim(),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.customerType === "regular" && data.lastName.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "lastNameRequired",
        path: ["lastName"],
      });
    }
  });

export type CreateCustomerFormValues = z.infer<typeof createCustomerFormSchema>;
