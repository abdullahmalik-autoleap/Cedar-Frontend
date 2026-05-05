import type { InspectionDetail } from "../types";

interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

/**
 * Data operations for digital vehicle inspections.
 */
export interface TechInspectionRepository {
  getInspection(
    inspectionId: string,
    estimateId: string,
    scope?: RequestScope
  ): Promise<InspectionDetail>;

  updateInspection(
    inspectionId: string,
    body: InspectionDetail,
    scope?: RequestScope
  ): Promise<{ id: string; message: string }>;

  getInspectionNotes(
    inspectionItemId: string,
    quality?: number,
    scope?: RequestScope
  ): Promise<string[]>;
}
