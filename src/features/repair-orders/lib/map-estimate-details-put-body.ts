import type { Customer, CustomerVehicleDetail } from "./mock-types";

import type { EstimatePriorityForDetailsPut } from "./pick-default-priority-from-estimate-init";

/** Mirrors legacy SPA PUT /estimates/details/:id when assigning customer + vehicle. */
export function mapEstimateDetailsPutBody(params: {
  customer: Customer;
  vehicle: CustomerVehicleDetail;
  title: string;
  priority: EstimatePriorityForDetailsPut;
}): Record<string, unknown> {
  const customerPayload: Record<string, unknown> = {
    ...params.customer,
    customerId: params.customer._id,
  };
  const vehiclePayload: Record<string, unknown> = {
    ...params.vehicle,
    _id: params.vehicle._id,
    vehicleId: params.vehicle._id,
  };

  return {
    title: params.title,
    customer: customerPayload,
    vehicle: vehiclePayload,
    forceMileageUpdate: false,
    updateGlobalMileage: true,
    priority: {
      priorityId: params.priority.priorityId,
      name: params.priority.name,
      color: params.priority.color,
      order: params.priority.order,
    },
    tags: [],
  };
}
