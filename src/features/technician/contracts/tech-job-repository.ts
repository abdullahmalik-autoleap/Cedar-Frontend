import type {
  DotNumberEntry,
  PriorityTag,
  ServiceDetailResponse,
  TechJobDetail,
  TechJobListResponse,
  TechJobServiceWriter,
  TechListEmployee,
} from "../types";

interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

/**
 * Data operations for the technician jobs domain.
 */
export interface TechJobRepository {
  getJobs(
    params: {
      tab: "assigned" | "completed";
      page: number;
      limit: number;
      sortField?: string;
      sortOrder?: 1 | -1;
    },
    scope?: RequestScope
  ): Promise<TechJobListResponse>;

  getJobDetail(estimateId: string, scope?: RequestScope): Promise<TechJobDetail>;

  getEstimateServiceWriter(
    estimateId: string,
    scope?: RequestScope
  ): Promise<TechJobServiceWriter | null>;

  getTechList(scope?: RequestScope): Promise<TechListEmployee[]>;

  getPriorityTags(scope?: RequestScope): Promise<PriorityTag[]>;

  getServiceDetail(
    estimateId: string,
    serviceId: string,
    scope?: RequestScope
  ): Promise<ServiceDetailResponse>;

  updateTireDotNumbers(
    params: {
      estimateId: string;
      serviceId: string;
      itemId: string;
      dotNumbers: DotNumberEntry[];
    },
    scope?: RequestScope
  ): Promise<string>;

  getServiceNotes(
    estimateId: string,
    serviceId: string,
    scope?: RequestScope
  ): Promise<string>;

  saveServiceNotes(
    estimateId: string,
    serviceId: string,
    notes: string,
    scope?: RequestScope
  ): Promise<string>;

  updateServiceWork(
    params: {
      title: string;
      estimateId: string;
      workId: string;
      status: "inprogress" | "pause" | "completed";
      forceStart?: boolean;
    },
    scope?: RequestScope
  ): Promise<unknown>;
}
