import type { WorkboardOrderServiceTech } from "../types";

export interface TechAssignServicePatch {
  serviceId: string;
  tech: WorkboardOrderServiceTech;
  authorize: boolean;
}

/**
 * Applies tech (and optional authorization) patches to the estimate `services` array
 * for PUT /estimates/service/:id. Matches rows by Mongo `_id`.
 */
export function mergeServicesForTechAssign(
  services: unknown[] | undefined,
  patches: TechAssignServicePatch[]
): unknown[] {
  const byId = new Map(patches.map((p) => [p.serviceId, p]));
  const list = Array.isArray(services) ? [...services] : [];

  return list.map((row) => {
    if (row == null || typeof row !== "object") return row;
    const id = (row as { _id?: string })._id;
    if (id == null) return row;
    const patch = byId.get(id);
    if (!patch) return row;

    const next: Record<string, unknown> = { ...(row as Record<string, unknown>), tech: patch.tech };
    if (patch.authorize) {
      next.authorized = true;
    }
    return next;
  });
}
