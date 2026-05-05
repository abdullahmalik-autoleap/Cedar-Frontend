import { z } from "zod";

export const appointmentCreateFormSchema = z
  .object({
    title: z.string().trim().min(1),
    color: z.string().min(1),
    concerns: z.array(
      z.object({
        notes: z.string(),
      })
    ),
    notes: z.string(),
    customerId: z.string().trim().min(1),
    vehicleId: z.string().trim().min(1),
    techId: z.string().trim().min(1),
    date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: z.string().trim().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().trim().regex(/^\d{2}:\d{2}$/),
    isConfirmationOn: z.boolean(),
    isReminderOn: z.boolean(),
    isSMS: z.boolean(),
    isEmail: z.boolean(),
    manualConfirm: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const [shRaw, smRaw] = data.startTime.split(":").map(Number);
    const [ehRaw, emRaw] = data.endTime.split(":").map(Number);
    const sh = shRaw ?? 0;
    const sm = smRaw ?? 0;
    const eh = ehRaw ?? 0;
    const em = emRaw ?? 0;
    const startM = sh * 60 + sm;
    const endM = eh * 60 + em;
    if (endM <= startM) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "endAfterStart",
        path: ["endTime"],
      });
    }
  });

export type AppointmentCreateFormValues = z.infer<typeof appointmentCreateFormSchema>;
