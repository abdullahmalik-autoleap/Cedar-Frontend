/**
 * napa-catalog — live NAPA PunchOut-backed part suggestions for the
 * repair-order suggestion rail. v0 is Brake Pads only, triggered by a
 * brake-noise concern and gated by the `napa-live-pricing` PostHog flag.
 */
export { NapaPartsRailSection } from "./components/napa-parts-rail-section";
export { useNapaLivePricingFlag, NAPA_LIVE_PRICING_FLAG } from "./hooks/use-napa-live-pricing-flag";
export {
  NAPA_PART_DRAG_PREFIX,
  buildNapaPartDragId,
  getNapaPartFromDragData,
  parseNapaPartDragId,
} from "./lib/napa-drag-id";
export type { NapaRoPart, NapaOnlineOrdersResponse } from "./types";
