"use client";

import { DEFAULT_BRAND_ID, type BrandId } from "@/shared/brand/brands";

export const ENTERPRISE_BRAND_FLAG = "enterprise-brand" as const;

export function useEnterpriseBrandFlag(): BrandId {
  return DEFAULT_BRAND_ID;
}
