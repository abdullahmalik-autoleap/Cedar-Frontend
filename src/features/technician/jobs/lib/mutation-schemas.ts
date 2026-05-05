import { z } from "zod";

/** Validates service timer action input before API call. */
export const serviceWorkInputSchema = z.object({
  action: z.enum(["start", "resume", "pause", "complete", "restart"]),
  title: z.string().min(1).max(500),
  workId: z.string().min(1),
  forceStart: z.boolean().optional(),
});

/** Validates VIN/mileage update input. */
export const vinMileageUpdateSchema = z.object({
  isForceUpdate: z.boolean(),
  isUpdateAcrossSystem: z.boolean(),
  mileage: z.string().min(1).max(20),
  vin: z.string().max(20),
});

/** Validates tire storage status change. */
export const tireStorageStatusSchema = z.object({
  tireStorageId: z.string().min(1),
  orderId: z.string().min(1),
  storageStatus: z.enum(["store", "return"]),
  inspectionId: z.string().optional(),
});

/** Top-level validation for inspection save/submit. */
export const inspectionSaveSchema = z.object({
  _id: z.string().min(1),
  title: z.string().min(1),
  status: z.enum(["todo", "inProgress", "completed", "new", "inprogress"]),
  inspectionStatus: z.enum(["todo", "completed"]).optional(),
  category: z.array(z.object({
    categoryId: z.string(),
    inspectionItems: z.array(z.unknown()),
  })),
});

/** Validates partial tire storage item save (only validates non-empty string IDs). */
export const tireStorageItemSaveSchema = z.record(z.string(), z.unknown()).refine(
  (v) => Object.keys(v).length > 0,
  { message: "Save body must not be empty" }
);
