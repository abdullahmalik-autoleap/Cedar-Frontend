import type { SalesTrendReportBody } from "../types/api-report-types";

export function buildDefaultSalesTrendBody(
  startDate: string,
  endDate: string,
  shopIds: string[],
  overrides: Partial<SalesTrendReportBody> = {}
): SalesTrendReportBody {
  return {
    startDate,
    endDate,
    skip: 0,
    limit: 25,
    sortField: "finalizeDate",
    sortOrder: -1,
    tags: [],
    customerType: "",
    tech: null,
    serviceWriter: null,
    companyName: [],
    isFleetCustomer: null,
    shopIds,
    dateType: "finalizeDate",
    isPaidFull: false,
    isUnpaid: false,
    isPaidPartial: false,
    finalizeType: [],
    thirdPartyAccount: [],
    ...overrides,
  };
}
