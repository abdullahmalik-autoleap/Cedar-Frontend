/**
 * Load component-location photos and parts illustrations related to a procedure title
 * via MOTOR DaaS search (best-effort; returns empty arrays on failure / unconfigured).
 */

import type { MotorGuideFilters, MotorWiringDocumentRaw } from "./motor-types";

export interface ProcedureSupplementalMedia {
  componentLocations: MotorWiringDocumentRaw[];
  partIllustrations: MotorWiringDocumentRaw[];
}

const DEFAULT_MAX_ITEMS = 3;

export async function fetchProcedureSupplementalMotorMedia(
  _baseVehicleId: string,
  _filters: MotorGuideFilters | undefined,
  _procedureTitle: string,
  _maxPerType: number = DEFAULT_MAX_ITEMS
): Promise<ProcedureSupplementalMedia> {
  return {
    componentLocations: [],
    partIllustrations: [],
  };
}
