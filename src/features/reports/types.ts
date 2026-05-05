export interface RequestScope {
  companyId?: string;
  shopId?: string;
}

export type ReportsDateType = "finalizeDate" | "invoiceDate";

export interface ReportsRangeContext {
  startIso: string;
  endIso: string;
  dateType: ReportsDateType;
}

export function apiScope(companyId: string | null, shopId: string | null): RequestScope {
  return { companyId: companyId ?? undefined, shopId: shopId ?? undefined };
}
