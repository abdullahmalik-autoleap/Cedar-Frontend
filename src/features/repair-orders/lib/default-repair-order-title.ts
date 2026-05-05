import type { Customer, CustomerVehicleDetail } from "./mock-types";

/**
 * Default visible + API title: "{First}'s {year} {make}" (e.g. Carson's 2010 Volvo).
 * Uses `firstName` when present; otherwise the first word of `fullName`.
 */
export function buildDefaultRepairOrderTitle(customer: Customer, vehicle: CustomerVehicleDetail): string {
  const explicitFirst = customer.firstName?.trim() ?? "";
  const fromFullName = (customer.fullName ?? "").trim().split(/\s+/)[0] ?? "";
  const first = explicitFirst || fromFullName;

  const yearRaw = vehicle.year;
  const yearPart =
    yearRaw != null && String(yearRaw).trim() !== "" ? String(yearRaw).trim() : "";
  const makePart = typeof vehicle.make === "string" ? vehicle.make.trim() : "";

  const tail = [yearPart, makePart].filter(Boolean).join(" ");

  if (first && tail) {
    return `${first}'s ${tail}`;
  }
  if (tail) return tail;
  if (first) return `${first}'s`;
  return (customer.fullName ?? "").trim() || "Untitled";
}
