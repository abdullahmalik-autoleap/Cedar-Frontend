export interface BaseOrderFilters {
  techs: string[];
  tags: string[];
  customerTags: string[];
  authorizationStatus: string;
  orderStatus: string;
  finalizeType: string[];
  serviceWriter: string;
}

export interface RepairOrderListFilters extends BaseOrderFilters {
  workFlowStatus: string;
}

export interface WorkboardQueryFilters extends BaseOrderFilters {
  priorities: string[];
}

export function countActiveBaseOrderFilters(
  filters: BaseOrderFilters,
  extraCount: number = 0
): number {
  let count = extraCount;
  if (filters.techs.length > 0) count++;
  if (filters.tags.length > 0) count++;
  if (filters.customerTags.length > 0) count++;
  if (filters.authorizationStatus) count++;
  if (filters.orderStatus) count++;
  if (filters.finalizeType.length > 0) count++;
  if (filters.serviceWriter) count++;
  return count;
}

export function serializeBaseOrderFilters(
  filters: BaseOrderFilters,
  opts?: { priorities?: string[]; workFlowStatus?: string }
): URLSearchParams {
  const qs = new URLSearchParams();
  for (const id of filters.techs) qs.append("techs", id);
  for (const id of filters.tags) qs.append("tags", id);
  for (const id of filters.customerTags) qs.append("customerTags", id);
  if (filters.authorizationStatus) qs.set("authorizationStatus", filters.authorizationStatus);
  if (filters.orderStatus) qs.set("orderStatus", filters.orderStatus);
  for (const value of filters.finalizeType) qs.append("finalizeType", value);
  if (filters.serviceWriter) qs.set("serviceWriter", filters.serviceWriter);
  if (opts?.workFlowStatus) qs.set("workFlowStatus", opts.workFlowStatus);
  for (const id of opts?.priorities ?? []) qs.append("priorities", id);
  return qs;
}
