import { getEstimateInit, postEstimateDraft, putEstimateDetails } from "./mock-api";
import type { RequestScope } from "./mock-types";
import type { Customer, CustomerVehicleDetail } from "./mock-types";

import { buildDefaultRepairOrderTitle } from "./default-repair-order-title";
import { mapEstimateDetailsPutBody } from "./map-estimate-details-put-body";
import { parseEstimateDraftId } from "./parse-estimate-draft-id";
import { pickDefaultPriorityFromEstimateInit } from "./pick-default-priority-from-estimate-init";

export async function ensureRepairOrderShell(
  customer: Customer,
  vehicle: CustomerVehicleDetail,
  scope: RequestScope
): Promise<{ estimateId: string; saved: unknown }> {
  const cId = scope.companyId ?? null;
  const sId = scope.shopId ?? null;
  const rawDraft = await postEstimateDraft(cId, sId);
  const estimateId = parseEstimateDraftId(rawDraft);
  const init = await getEstimateInit(estimateId, cId, sId);
  const priority = pickDefaultPriorityFromEstimateInit(init);
  const body = mapEstimateDetailsPutBody({
    customer,
    vehicle,
    title: buildDefaultRepairOrderTitle(customer, vehicle),
    priority,
  });
  const saved = await putEstimateDetails(estimateId, body, cId, sId);
  return { estimateId, saved };
}
