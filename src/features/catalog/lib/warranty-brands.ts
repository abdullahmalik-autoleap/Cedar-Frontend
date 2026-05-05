/**
 * Static brand catalog for the Warranty plan modal's brand-scope multi-select.
 *
 * Includes "Big O" — the AAIA DLBF brand name used by Big O Tires stores.
 * Selecting "All brands, except → Big O" is the canonical Tire Protection Plan
 * exclusion pattern (Big O sells its own TPP, so other-brand stores typically
 * exclude Big O from their plan eligibility).
 */
export interface WarrantyBrandOption {
  id: string;
  name: string;
}

export const WARRANTY_BRAND_OPTIONS: ReadonlyArray<WarrantyBrandOption> = [
  { id: "big-o", name: "Big O" },
  { id: "bfgoodrich", name: "BFGoodrich" },
  { id: "bridgestone", name: "Bridgestone" },
  { id: "continental", name: "Continental" },
  { id: "cooper", name: "Cooper" },
  { id: "dunlop", name: "Dunlop" },
  { id: "falken", name: "Falken" },
  { id: "firestone", name: "Firestone" },
  { id: "general", name: "General" },
  { id: "goodyear", name: "Goodyear" },
  { id: "hankook", name: "Hankook" },
  { id: "kumho", name: "Kumho" },
  { id: "michelin", name: "Michelin" },
  { id: "nexen", name: "Nexen" },
  { id: "nitto", name: "Nitto" },
  { id: "pirelli", name: "Pirelli" },
  { id: "sumitomo", name: "Sumitomo" },
  { id: "toyo", name: "Toyo" },
  { id: "uniroyal", name: "Uniroyal" },
  { id: "yokohama", name: "Yokohama" },
];

export function findWarrantyBrandName(id: string): string | null {
  const match = WARRANTY_BRAND_OPTIONS.find((b) => b.id === id);
  return match ? match.name : null;
}

export function findWarrantyBrandNames(ids: readonly string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const name = findWarrantyBrandName(id);
    if (name) out.push(name);
  }
  return out;
}
