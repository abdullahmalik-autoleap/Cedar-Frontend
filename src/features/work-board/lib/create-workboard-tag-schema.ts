import { z } from "zod";

export const WorkboardTagCategory = {
  SERVICE: "service",
  CUSTOM: "custom",
} as const;

export type WorkboardTagCategory =
  (typeof WorkboardTagCategory)[keyof typeof WorkboardTagCategory];

export const workboardCreateTagSchema = z.object({
  name: z.string().trim().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  tagCategory: z.enum([WorkboardTagCategory.SERVICE, WorkboardTagCategory.CUSTOM]),
  iconId: z.string().min(1),
  icon: z.string().min(1),
  iconName: z.string().min(1),
});

export type WorkboardCreateTagFormValues = z.infer<typeof workboardCreateTagSchema>;
