import type { RepairOrderConcernDraft } from "./repair-order-concern-draft";

/** Keywords in concern titles that imply a brake-noise complaint. */
const BRAKE_NOISE_PATTERNS: ReadonlyArray<RegExp> = [
  /\bbrake[s]?\b[^.\n]*\b(noise|squeak|squeal|grind|grinding|squeaking|squealing)\b/i,
  /\b(squeak|squeal|grind|grinding|squeaking|squealing)\b[^.\n]*\bbrake[s]?\b/i,
  /\bbrake noise\b/i,
];

/** Pure matcher — exported for unit testing and reuse in analytics. */
export function isBrakeNoiseConcern(draft: Pick<RepairOrderConcernDraft, "category" | "notes">): boolean {
  const haystack = `${draft.category} ${draft.notes}`;
  return BRAKE_NOISE_PATTERNS.some((re) => re.test(haystack));
}

/** Does the staged RO contain any brake-noise concern? Used to gate the NAPA rail. */
export function isBrakeNoiseConcernActive(
  concerns: ReadonlyArray<Pick<RepairOrderConcernDraft, "category" | "notes">>
): boolean {
  return concerns.some(isBrakeNoiseConcern);
}
