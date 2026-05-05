import { findWarrantyBrandNames } from "./warranty-brands";
import type {
  WarrantyAdjustmentMatrix,
  WarrantyBrandScope,
  WarrantyCreateFormValues,
  WarrantyPricingKind,
} from "./warranty-create-schema";

export interface WarrantyPricingPreviewInput {
  pricingKind: WarrantyPricingKind;
  flatAmount: number | null;
  percentRate: number | null;
  percentMin: number | null;
  percentMax: number | null;
  /** The reference tire price the preview multiplies against. Defaults to $200. */
  sampleTirePrice?: number;
}

export interface WarrantyPricingPreviewResult {
  /** Computed per-tire fee, or null when inputs are insufficient. */
  perTireFee: number | null;
  sampleTirePrice: number;
}

const DEFAULT_SAMPLE_TIRE_PRICE = 200;

export function computeWarrantyPricingPreview(
  input: WarrantyPricingPreviewInput
): WarrantyPricingPreviewResult {
  const sampleTirePrice = input.sampleTirePrice ?? DEFAULT_SAMPLE_TIRE_PRICE;

  if (input.pricingKind === "flat") {
    if (input.flatAmount == null) return { perTireFee: null, sampleTirePrice };
    return { perTireFee: Math.max(0, input.flatAmount), sampleTirePrice };
  }

  if (input.percentRate == null) return { perTireFee: null, sampleTirePrice };
  let fee = (sampleTirePrice * input.percentRate) / 100;
  if (input.percentMin != null) fee = Math.max(fee, input.percentMin);
  if (input.percentMax != null) fee = Math.min(fee, input.percentMax);
  return { perTireFee: Math.max(0, fee), sampleTirePrice };
}

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const NUM_NO_TRAILING = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

export function formatWarrantyMoney(value: number): string {
  return USD.format(value);
}

export function formatWarrantyPercent(value: number): string {
  return `${NUM_NO_TRAILING.format(value)}%`;
}

export interface WarrantyKeyTermsInput {
  pricingKind: WarrantyPricingKind;
  flatAmount: number | null;
  percentRate: number | null;
  percentMin: number | null;
  percentMax: number | null;
  replacementMonths: number | null | undefined;
  proratedMonths: number | null | undefined;
  brandScope?: WarrantyBrandScope;
  brandNames?: readonly string[];
  adjustmentHandling?: WarrantyAdjustmentMatrix;
}

/**
 * Single-line natural-language summary of a plan, e.g.
 *   "1.5% of retail (min $1, max $40) · 36 mo repl"
 *   "$49.99/tire flat · 36 mo repl · 12 mo pror"
 *   "All brands except Big O · 1.5% of retail · 36 mo repl"
 */
export function formatWarrantyKeyTerms(input: WarrantyKeyTermsInput): string {
  const segments: string[] = [];

  if (input.brandScope === "exclude" && input.brandNames && input.brandNames.length > 0) {
    segments.push(`All brands except ${input.brandNames.join(", ")}`);
  } else if (input.brandScope === "include" && input.brandNames && input.brandNames.length > 0) {
    segments.push(input.brandNames.join(", "));
  }

  if (input.pricingKind === "flat") {
    if (input.flatAmount != null) {
      segments.push(`${formatWarrantyMoney(input.flatAmount)}/tire flat`);
    } else {
      segments.push("Flat per-tire fee");
    }
  } else {
    if (input.percentRate != null) {
      let pricing = `${formatWarrantyPercent(input.percentRate)} of retail`;
      const bounds: string[] = [];
      if (input.percentMin != null) bounds.push(`min ${formatWarrantyMoney(input.percentMin)}`);
      if (input.percentMax != null) bounds.push(`max ${formatWarrantyMoney(input.percentMax)}`);
      if (bounds.length > 0) pricing += ` (${bounds.join(", ")})`;
      segments.push(pricing);
    } else {
      segments.push("% of retail");
    }
  }

  if (typeof input.replacementMonths === "number" && input.replacementMonths > 0) {
    segments.push(`${input.replacementMonths} mo repl`);
  }

  if (typeof input.proratedMonths === "number" && input.proratedMonths > 0) {
    segments.push(`${input.proratedMonths} mo pror`);
  }

  return segments.join(" · ");
}

/** Build key-terms input directly from form values (used in modal preview). */
export function formValuesToWarrantyKeyTermsInput(
  values: WarrantyCreateFormValues
): WarrantyKeyTermsInput {
  const brandNames = values.brandScope === "all" ? [] : findWarrantyBrandNames(values.brandIds);
  return {
    pricingKind: values.pricingKind,
    flatAmount: values.flatAmount,
    percentRate: values.percentRate,
    percentMin: values.percentMin,
    percentMax: values.percentMax,
    replacementMonths: values.replacementMonths,
    proratedMonths: values.proratedMonths,
    brandScope: values.brandScope,
    brandNames,
    adjustmentHandling: values.adjustmentHandling,
  };
}
