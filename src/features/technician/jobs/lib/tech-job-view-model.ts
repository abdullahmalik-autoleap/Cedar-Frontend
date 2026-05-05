import type { TechJobDetail, TechJobListRecord } from "../../types";

export interface TechJobViewModel {
  id: string;
  code: string;
  title: string;
  customerName: string;
  vehicleName: string;
  activeServiceTitle: string | null;
  workedHours: number;
  nextAction: "start" | "pause" | "complete";
}

function resolveNextAction(status: string | undefined): TechJobViewModel["nextAction"] {
  if (status === "inprogress") return "pause";
  if (status === "pause") return "start";
  return "complete";
}

export function toTechJobViewModel(job: TechJobListRecord | TechJobDetail): TechJobViewModel {
  const services = "services" in job && Array.isArray(job.services) ? job.services : [];
  const activeService =
    services.find((service) => service.status === "inprogress") ??
    services.find((service) => service.status === "pause") ??
    services[0];

  const workedHours =
    "services" in job
      ? services.reduce((sum, service) => {
          if ("workedHours" in service && typeof service.workedHours === "number") {
            return sum + service.workedHours;
          }
          return sum;
        }, 0)
      : 0;

  return {
    id: job._id,
    code: job.code,
    title: job.title,
    customerName: job.customer?.fullName ?? "",
    vehicleName: job.vehicle?.name ?? "",
    activeServiceTitle: activeService?.title ?? null,
    workedHours,
    nextAction: resolveNextAction(activeService?.status),
  };
}
