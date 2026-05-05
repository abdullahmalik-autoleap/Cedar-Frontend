import type { TechJobServiceTech } from "../../types";

type ServiceStatusLike = "new" | "inprogress" | "complete" | "completed" | "pause";

interface ServiceWithStatus {
  status?: ServiceStatusLike;
  tech: TechJobServiceTech | null;
  hTechOne?: TechJobServiceTech | null;
  hTechTwo?: TechJobServiceTech | null;
}

/**
 * Returns the status relevant to the current technician rather than the
 * service-level status. When multiple techs are assigned to a service,
 * `service.status` reflects the overall state (stays "inprogress" until
 * every tech finishes). Each tech slot has its own `workStatus`.
 * The UI should show actions based on the tech's own status.
 */
export function getEffectiveTechStatus(
  service: ServiceWithStatus,
  techId: string | null | undefined,
): ServiceStatusLike {
  const serviceStatus = service.status ?? "new";
  if (!techId) return serviceStatus;

  const matchedSlot = findMatchingTechSlot(service, techId);
  if (matchedSlot) {
    const ws = matchedSlot.workStatus;
    if (ws === "complete") return "completed";
    if (ws === "inprogress" && serviceStatus === "pause") return "pause";
    if (ws === "pause") return "pause";
    return ws;
  }

  return serviceStatus;
}

function findMatchingTechSlot(
  service: ServiceWithStatus,
  techId: string,
): TechJobServiceTech | null {
  if (service.tech?.techId === techId) return service.tech;
  if (service.hTechOne?.techId === techId) return service.hTechOne;
  if (service.hTechTwo?.techId === techId) return service.hTechTwo;
  return null;
}
