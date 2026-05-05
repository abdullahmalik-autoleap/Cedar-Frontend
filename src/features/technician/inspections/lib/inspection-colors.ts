import { InspectionColor } from "../types";

export const INSPECTION_COLOR_MAP: Record<
  InspectionColor,
  { label: string; bgClass: string; textClass: string; borderClass: string }
> = {
  [InspectionColor.NOT_INSPECTED]: {
    label: "Not Inspected",
    bgClass: "bg-slate-50",
    textClass: "text-slate-400",
    borderClass: "border-slate-300",
  },
  [InspectionColor.GOOD]: {
    label: "OK",
    bgClass: "bg-green-50",
    textClass: "text-green-700",
    borderClass: "border-green-700",
  },
  [InspectionColor.CAUTION]: {
    label: "Warning",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    borderClass: "border-amber-700",
  },
  [InspectionColor.IMMEDIATE]: {
    label: "Fault",
    bgClass: "bg-red-50",
    textClass: "text-red-700",
    borderClass: "border-red-700",
  },
};

/** Cycle to the next color index: -1 -> 0 -> 1 -> 2 -> -1 */
export function nextInspectionColor(current: InspectionColor): InspectionColor {
  const order: InspectionColor[] = [
    InspectionColor.NOT_INSPECTED,
    InspectionColor.GOOD,
    InspectionColor.CAUTION,
    InspectionColor.IMMEDIATE,
  ];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length] as InspectionColor;
}
