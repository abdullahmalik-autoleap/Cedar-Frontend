import { z } from "zod";

const tireSizeModeSchema = z.enum(["structured", "raw"]);

const tireSeasonalitySchema = z.enum([
  "",
  "allSeason",
  "allWeather",
  "summer",
  "winter",
  "performance",
  "touring",
  "highwayTerrain",
  "allTerrain",
  "mudTerrain",
]);

const tireMileageUnitSchema = z.enum(["miles", "km"]);

export const tireCreateFormSchema = z
  .object({
    brand: z.object({ id: z.string().optional(), name: z.string().optional() }),
    model: z.string().trim().min(1).max(200),
    titleFR: z.string().max(200).optional(),
    titleES: z.string().max(200).optional(),
    code: z.string().max(50).optional(),
    cost: z.number(),
    price: z.number(),
    markUp: z.number(),
    status: z.boolean(),
    isTaxable: z.boolean(),
    displayHoursOnOrder: z.boolean(),
    displayDescOnOrder: z.boolean(),
    commissionable: z.boolean(),
    isWarrantyEligible: z.boolean(),
    seasonality: tireSeasonalitySchema,
    tireType: z
      .object({
        name: z.string().optional(),
        tireTypeId: z.string().optional(),
        isCommercial: z.boolean().optional(),
      })
      .optional(),
    sizeMode: tireSizeModeSchema,
    tireWidth: z.string().max(10).optional(),
    tireProfile: z.string().max(10).optional(),
    tireDiameter: z.string().max(10).optional(),
    rawSize: z.string().max(30).optional(),
    description: z.string().max(2000).optional(),
    descriptionFR: z.string().max(2000).optional(),
    descriptionES: z.string().max(2000).optional(),
    notes: z.string().max(2000).optional(),
    internalNotes: z.string().max(2000).optional(),
    qboItemRefId: z.string().optional(),
    category: z
      .object({
        _id: z.string().optional(),
        name: z.string().optional(),
        categoryId: z.string().optional(),
        categoryName: z.string().optional(),
        subCategoryId: z.string().optional(),
        subCategoryName: z.string().optional(),
        subSubCategoryId: z.string().optional(),
        subSubCategoryName: z.string().optional(),
      })
      .optional(),
    salesCode: z.record(z.string(), z.unknown()).optional(),
    supplier: z.object({ supplierId: z.string().optional(), name: z.string().optional() }).optional(),
    pricing: z
      .object({
        pricingId: z.string().optional(),
        pricingRuleId: z.string().optional(),
        name: z.string().optional(),
      })
      .optional(),
    hasFet: z.boolean(),
    fetValue: z.number(),
    /** Default quantity dropped on a repair order line (API field: `count`). */
    defaultQuantity: z.number(),
    /** Whether this tire is tracked as stocked inventory. */
    hasMarkedInventory: z.boolean(),
    /** Hazmat / FET catalog item ids associated with this tire. Wire format: `[{ itemId }]`. */
    associatedFees: z.array(
      z.object({
        itemId: z.string(),
        title: z.string().optional(),
        price: z.number().optional(),
      })
    ),
    loadIndex: z.string().max(20).optional(),
    loadIndexDual: z.string().max(20).optional(),
    speedRating: z.string().max(20).optional(),
    loadRange: z.string().max(20).optional(),
    sideWallStyle: z.string().max(50).optional(),
    utqg: z.string().max(50).optional(),
    wear: z.string().max(20).optional(),
    traction: z.string().max(20).optional(),
    temp: z.string().max(20).optional(),
    mileageRating: z.string().max(20).optional(),
    mileageUnit: tireMileageUnitSchema,
    maxQuantity: z.number(),
    restockLevel: z.number(),
    /**
     * Inventory locations the tire can be stocked at. Wire format mirrors the
     * `locations` array in `POST /items/create/tire` (see `tire-1.har`):
     *   `[{ locationId, name, warehouseId }]`.
     */
    locations: z.array(
      z.object({
        locationId: z.string(),
        name: z.string().optional(),
        warehouseId: z.string().optional(),
      })
    ),
    tags: z.array(
      z.object({
        _id: z.string(),
        categoryId: z.string().optional(),
        name: z.string().optional(),
      })
    ),
  })
  .superRefine((data, ctx) => {
    if (!data.brand.name?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["brand", "name"],
        message: "tireCreateBrandError",
      });
    }

    if (data.sizeMode === "structured") {
      if (!data.tireWidth?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tireWidth"],
          message: "tireCreateSizeWidthError",
        });
      }
      if (!data.tireProfile?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tireProfile"],
          message: "tireCreateSizeProfileError",
        });
      }
      if (!data.tireDiameter?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tireDiameter"],
          message: "tireCreateSizeDiameterError",
        });
      }
    }

    if (data.sizeMode === "raw" && !data.rawSize?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rawSize"],
        message: "tireCreateRawSizeError",
      });
    }

    if (Number.isNaN(data.cost) || data.cost < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cost"],
        message: "tireCreateCostError",
      });
    }

    if (Number.isNaN(data.price) || data.price < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "tireCreatePriceError",
      });
    }

    if (data.hasFet && (Number.isNaN(data.fetValue) || data.fetValue < 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["fetValue"],
        message: "tireCreateFetError",
      });
    }

    if (Number.isNaN(data.defaultQuantity) || data.defaultQuantity < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["defaultQuantity"],
        message: "tireCreateDefaultQuantityError",
      });
    }
  });

export type TireCreateFormValues = z.infer<typeof tireCreateFormSchema>;

interface TireCreateDefaultValuesOptions {
  defaultTaxable?: boolean;
}

export function getTireCreateDefaultValues(
  options?: TireCreateDefaultValuesOptions
): TireCreateFormValues {
  return {
    brand: { id: "", name: "" },
    model: "",
    titleFR: "",
    titleES: "",
    code: "",
    cost: 0,
    price: 0,
    markUp: 0,
    status: true,
    isTaxable: options?.defaultTaxable ?? true,
    displayHoursOnOrder: true,
    displayDescOnOrder: true,
    commissionable: true,
    isWarrantyEligible: false,
    seasonality: "",
    tireType: { name: "Passenger", tireTypeId: "1", isCommercial: false },
    sizeMode: "structured",
    tireWidth: "",
    tireProfile: "",
    tireDiameter: "",
    rawSize: "",
    description: "",
    descriptionFR: "",
    descriptionES: "",
    notes: "",
    internalNotes: "",
    qboItemRefId: "",
    category: undefined,
    salesCode: {},
    supplier: undefined,
    pricing: undefined,
    hasFet: false,
    fetValue: 0,
    defaultQuantity: 4,
    hasMarkedInventory: true,
    associatedFees: [],
    loadIndex: "",
    loadIndexDual: "",
    speedRating: "",
    loadRange: "",
    sideWallStyle: "",
    utqg: "",
    wear: "",
    traction: "",
    temp: "",
    mileageRating: "",
    mileageUnit: "miles",
    maxQuantity: 0,
    restockLevel: 0,
    locations: [],
    tags: [],
  };
}
