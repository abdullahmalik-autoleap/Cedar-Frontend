import type { TechJobService, TechJobServiceTech } from "../../types";

export type ServiceOwnership = "mine" | "unassigned" | "other";

function isAssignedToTech(tech: TechJobServiceTech | null | undefined, techId: string | null | undefined): boolean {
  if (!tech || !techId) return false;
  return tech.techId === techId;
}

/** Returns whether the logged-in tech is assigned (primary or helper), unassigned, or assigned to someone else. */
export function getServiceOwnership(
  service: TechJobService,
  techId: string | null | undefined,
): ServiceOwnership {
  const hasAnyTech = service.tech || service.hTechOne || service.hTechTwo;
  if (!hasAnyTech) return "unassigned";

  if (
    isAssignedToTech(service.tech, techId) ||
    isAssignedToTech(service.hTechOne, techId) ||
    isAssignedToTech(service.hTechTwo, techId)
  ) {
    return "mine";
  }

  return "other";
}

export interface PartitionedServices {
  myServices: TechJobService[];
  unassignedServices: TechJobService[];
  otherServices: TechJobService[];
}

/** Splits a service list into three buckets based on the logged-in tech's assignment. */
export function partitionServicesByOwnership(
  services: TechJobService[],
  techId: string | null | undefined,
): PartitionedServices {
  const myServices: TechJobService[] = [];
  const unassignedServices: TechJobService[] = [];
  const otherServices: TechJobService[] = [];

  for (const service of services) {
    const ownership = getServiceOwnership(service, techId);
    if (ownership === "mine") myServices.push(service);
    else if (ownership === "unassigned") unassignedServices.push(service);
    else otherServices.push(service);
  }

  return { myServices, unassignedServices, otherServices };
}
