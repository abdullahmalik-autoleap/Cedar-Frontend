import type { WorkboardOrderCard } from "../types";

export const getRowFlagCount = (row: WorkboardOrderCard): number =>
  (row.techRequestServices ?? 0) + (row.officeRequestServices ?? 0);

export const rowHasPartsAwaiting = (row: WorkboardOrderCard): boolean => {
  const ordered = row.itemOrdered ?? 0;
  const delivered = row.itemDelivered ?? 0;
  return ordered > delivered;
};

export const getServiceProgressLabel = (row: WorkboardOrderCard): string => {
  const total = row.totalServices ?? 0;
  const done = row.completedServices ?? 0;
  return `${done}/${total}`;
};

export const getVehicleRowAccent = (row: WorkboardOrderCard): string => {
  if (getRowFlagCount(row) > 0) return "border-l-red-400";
  if (rowHasPartsAwaiting(row)) return "border-l-blue-400";
  if (row.isPaidFull) return "border-l-green-400";
  if (row.isPaidPartial || row.isDepositPaid) return "border-l-amber-400";
  return "border-l-slate-300";
};

export const toPaymentBadge = (row: WorkboardOrderCard): {
  label: string;
  tone: "success" | "warning" | "info";
} | null => {
  if (row.isPaidFull) return { label: "paid", tone: "success" };
  if (row.isPaidPartial) return { label: "partial", tone: "warning" };
  if (row.isDepositPaid) return { label: "deposit", tone: "info" };
  return null;
};
