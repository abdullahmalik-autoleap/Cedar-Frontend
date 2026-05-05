"use client";

import { useBrandContext } from "@/shared/brand/brand-provider";
import { getBrand, type BrandId, type BrandDefinition } from "@/shared/brand/brands";

interface UseBrandResult {
  /** Resolved brand id (override → flag → default) */
  brand: BrandId;
  /** Full brand definition (display name, swatch, logos) */
  definition: BrandDefinition;
}

/**
 * Read-only hook for consumers that just need the active brand.
 * Use `useBrandContext()` directly when you need the setters
 * (e.g. the internal settings panel or the flag bridge).
 */
export function useBrand(): UseBrandResult {
  const { brand } = useBrandContext();
  return { brand, definition: getBrand(brand) };
}
