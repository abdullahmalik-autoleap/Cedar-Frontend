import type { Tech, WorkboardOrderCard } from "../types";

import type { TeamRosterEntry, TeamRosterGroups } from "../types";

const EMPTY_GROUPS: TeamRosterGroups = {
  working: [],
  available: [],
  off: [],
};

interface ActiveAssignment {
  orderId: string;
  vehicleLabel: string;
  serviceLabel: string;
  isHelper: boolean;
}

const toFullName = (firstName: string, lastName: string) => `${firstName} ${lastName}`.trim();

const getActiveAssignmentsByTech = (orders: WorkboardOrderCard[]) => {
  const assignments = new Map<string, ActiveAssignment>();

  orders.forEach((order) => {
    const vehicleLabel = order.vehicle?.name ?? "";

    order.services.forEach((service) => {
      const title = service.title || "Service";

      if (service.tech?.techId && !assignments.has(service.tech.techId)) {
        assignments.set(service.tech.techId, {
          orderId: order.orderId,
          vehicleLabel,
          serviceLabel: title,
          isHelper: false,
        });
      }
    });
  });

  return assignments;
};

export const groupTeamRoster = (techs: Tech[], orders: WorkboardOrderCard[]): TeamRosterGroups => {
  if (techs.length === 0) {
    return EMPTY_GROUPS;
  }

  const assignmentByTech = getActiveAssignmentsByTech(orders);

  const groups: TeamRosterGroups = {
    working: [],
    available: [],
    off: [],
  };

  techs.forEach((tech) => {
    const assignment = assignmentByTech.get(tech._id);
    const entry: TeamRosterEntry = {
      techId: tech._id,
      fullName: toFullName(tech.firstName, tech.lastName),
      initials: tech.initials || "NA",
      registrationNumber: tech.registrationNumber ?? "",
      status: "off",
      activeOrderId: assignment?.orderId ?? null,
      activeVehicleLabel: assignment?.vehicleLabel ?? null,
      activeServiceLabel: assignment?.serviceLabel ?? null,
      isHelper: assignment?.isHelper ?? false,
    };

    if (!tech.clockedIn) {
      groups.off.push(entry);
      return;
    }

    if (assignment) {
      entry.status = "working";
      groups.working.push(entry);
      return;
    }

    entry.status = "available";
    groups.available.push(entry);
  });

  return groups;
};
