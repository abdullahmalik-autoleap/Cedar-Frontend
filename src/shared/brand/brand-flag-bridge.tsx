"use client"; // Client: reads PostHog flag and writes into BrandProvider context

import { useEffect } from "react";

import { useEnterpriseBrandFlag } from "@/features/feature-flags/hooks/use-enterprise-brand-flag";
import { useBrandContext } from "./brand-provider";

/**
 * Mounts inside `BrandProvider` and pipes the PostHog `enterprise-brand`
 * flag value into the provider's `flagBrand` state. The provider then
 * resolves the active brand as `override ?? flagBrand ?? default`.
 *
 * Renders nothing — pure side-effect bridge.
 */
export function BrandFlagBridge() {
  const flagBrand = useEnterpriseBrandFlag();
  const { setFlagBrand } = useBrandContext();

  useEffect(() => {
    setFlagBrand(flagBrand);
  }, [flagBrand, setFlagBrand]);

  return null;
}
