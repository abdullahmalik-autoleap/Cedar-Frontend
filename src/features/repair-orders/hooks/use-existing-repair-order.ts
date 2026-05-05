"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getConcernsByOrder,
  getCustomer,
  getEstimateById,
  getEstimateConcernCatalogLinks,
  getVehicleDetail,
} from "../lib/mock-api";
import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";
import { repairOrderKeys } from "../lib/mock-query-keys";

import { mapEstimateAndConcernsToDrafts } from "../lib/map-estimate-and-concerns-to-drafts";
import type { ExistingRepairOrder } from "../models/existing-repair-order";

interface UseExistingRepairOrderArgs {
  repairOrderId: string;
  companyId: string | null;
  shopId: string | null;
  enabled?: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function readString(record: Record<string, unknown> | null, keys: string[]): string | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }
  return null;
}

/** Like readString but also handles populated MongoDB references (objects with `_id`). */
function readIdField(record: Record<string, unknown> | null, keys: string[]): string | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
    if (typeof value === "object" && value !== null) {
      const nested = (value as Record<string, unknown>)._id;
      if (typeof nested === "string" && nested.trim().length > 0) {
        return nested;
      }
    }
  }
  return null;
}

function readWorkflowName(source: unknown): string | undefined {
  const workflow = asRecord(source);
  const nestedName = readString(asRecord(workflow?.workFlowStatus), ["name"]);
  return nestedName ?? readString(workflow, ["workflowName", "workFlowStatusName"]) ?? undefined;
}

function fallbackCustomerFromEstimate(source: Record<string, unknown> | null): Customer {
  const customerRecord = asRecord(source?.customer);
  const customerId =
    readString(customerRecord, ["customerId", "_id", "id"]) ??
    readString(source, ["customerId", "customerID"]) ??
    "unknown-customer";
  const fullName =
    readString(customerRecord, ["fullName", "displayName", "companyName"]) ?? "Unknown customer";

  return {
    _id: customerId,
    fullName,
    companyName: readString(customerRecord, ["companyName"]) ?? undefined,
    email: readString(customerRecord, ["email"]) ?? undefined,
    phone: readString(customerRecord, ["phone"]) ?? undefined,
    isActive: true,
  };
}

function fallbackVehicleFromEstimate(source: Record<string, unknown> | null): CustomerVehicleDetail {
  const vehicleRecord = asRecord(source?.vehicle);
  const vehicleId =
    readString(vehicleRecord, ["vehicleId", "_id", "id"]) ??
    readString(source, ["vehicleId", "vehicleID"]) ??
    "unknown-vehicle";
  const name = readString(vehicleRecord, ["name", "vehicleName"]) ?? "Unknown vehicle";

  return {
    _id: vehicleId,
    name,
    vehicleName: readString(vehicleRecord, ["vehicleName"]) ?? undefined,
    licensePlateNo: readString(vehicleRecord, ["licensePlateNo"]) ?? undefined,
  };
}

export const useExistingRepairOrder = ({
  repairOrderId,
  companyId,
  shopId,
  enabled = true,
}: UseExistingRepairOrderArgs) =>
  useQuery({
    queryKey: repairOrderKeys.detail(repairOrderId, companyId, shopId),
    enabled: enabled && repairOrderId.trim().length > 0 && companyId != null && shopId != null,
    queryFn: async (): Promise<ExistingRepairOrder> => {
      const estimate = await getEstimateById(repairOrderId, companyId, shopId);
      const estimateRecord = asRecord(estimate);
      const customerId =
        readIdField(asRecord(estimateRecord?.customer), ["customerId", "_id", "id"]) ??
        readIdField(estimateRecord, ["customerId", "customerID"]);
      const vehicleId =
        readIdField(asRecord(estimateRecord?.vehicle), ["vehicleId", "_id", "id"]) ??
        readIdField(estimateRecord, ["vehicleId", "vehicleID"]);

      const concerns = await getConcernsByOrder(repairOrderId, { companyId, shopId });

      const [customer, vehicle, catalogLinks] = await Promise.all([
        customerId && vehicleId
          ? getCustomer(customerId, companyId, shopId)
          : Promise.resolve(fallbackCustomerFromEstimate(estimateRecord)),
        customerId && vehicleId
          ? getVehicleDetail(vehicleId, { companyId, shopId })
          : Promise.resolve(fallbackVehicleFromEstimate(estimateRecord)),
        getEstimateConcernCatalogLinks(repairOrderId, { companyId, shopId }).catch(
          (error): Record<string, string> => {
            console.warn("[useExistingRepairOrder] concern catalog links fetch failed", error);
            return {};
          },
        ),
      ]);

      const drafts = mapEstimateAndConcernsToDrafts(estimate, concerns);
      const concernDrafts = drafts.map((d) => ({
        ...d,
        catalogConcernId:
          d.serverConcernId && catalogLinks[d.serverConcernId]
            ? catalogLinks[d.serverConcernId]
            : d.catalogConcernId,
      }));

      return {
        estimateId: repairOrderId,
        code: estimate.code,
        title: typeof estimate.title === "string" ? estimate.title : undefined,
        workflowName: readWorkflowName(estimate),
        customer,
        vehicle: vehicle as CustomerVehicleDetail,
        concernDrafts,
      };
    },
  });
