import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";

import type { RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";
import type { CommandBarMode } from "../lib/command-bar-types";

export type RepairOrderFlowStep = "selection" | "concerns";
export type RepairOrderConcernCanvasStep = "intake" | "work";

export interface RepairOrderShellState {
  estimateId: string;
  code?: string;
  title?: string;
  workflowName?: string;
}

export interface RepairOrderDraftSession {
  customer: Customer | null;
  vehicle: CustomerVehicleDetail | null;
  shell: RepairOrderShellState | null;
  flowStep: RepairOrderFlowStep;
  concernCanvasStep: RepairOrderConcernCanvasStep;
  concernInput: string;
  concernDrafts: RepairOrderConcernDraft[];
  selectedConcernId: string | null;
  commandBarMode: CommandBarMode;
  focusedServiceId: string | null;
}
