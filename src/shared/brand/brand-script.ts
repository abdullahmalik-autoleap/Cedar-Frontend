import { BRAND_IDS, DEFAULT_BRAND_ID } from "./brands";

/**
 * Generates the blocking brand-init script string injected before
 * hydration to set `data-brand` on `<html>`. Mirrors `theme-script.ts`
 * to prevent flash-of-default-brand on full-page loads.
 *
 * Only the manual `localStorage` override is honored at this stage —
 * the PostHog flag value is not yet available pre-hydration. Flag-driven
 * brand application happens in a client effect after PostHog loads.
 */
export function buildBrandScript(
  storageKey: string,
  defaultBrand: string,
): string {
  const validBrandsLiteral = JSON.stringify(BRAND_IDS);
  return `(function(){
  var d=document.documentElement,b;
  try{b=localStorage.getItem('${storageKey}')}catch(e){}
  var v=${validBrandsLiteral};
  if(!b||v.indexOf(b)===-1)b='${defaultBrand}';
  d.setAttribute('data-brand',b);
})()`;
}

export const DEFAULT_BRAND_STORAGE_KEY = "brand-override";

export const BRAND_INIT_SCRIPT = buildBrandScript(
  DEFAULT_BRAND_STORAGE_KEY,
  DEFAULT_BRAND_ID,
);
