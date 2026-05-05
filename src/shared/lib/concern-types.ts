export const CONCERN_TYPE = {
  CUSTOMER_CONCERN: "customerConcern",
  SAFETY_ISSUE: "safetyIssue",
  MONITOR_TIME_MILEAGE: "monitorTimeMileage",
  WHILE_HERE: "whileHere",
  MAINTAINANCE_ITEM: "maintainanceItem",
  COSMETIC_ITEM: "cosmeticItem",
} as const;

export type ConcernType = (typeof CONCERN_TYPE)[keyof typeof CONCERN_TYPE];

export const DEFAULT_CONCERN_TYPE: ConcernType = CONCERN_TYPE.CUSTOMER_CONCERN;

export const CONCERN_TYPE_VALUES = [
  CONCERN_TYPE.CUSTOMER_CONCERN,
  CONCERN_TYPE.SAFETY_ISSUE,
  CONCERN_TYPE.MONITOR_TIME_MILEAGE,
  CONCERN_TYPE.WHILE_HERE,
  CONCERN_TYPE.MAINTAINANCE_ITEM,
  CONCERN_TYPE.COSMETIC_ITEM,
] as const satisfies readonly ConcernType[];

export function isConcernType(value: unknown): value is ConcernType {
  return typeof value === "string" && CONCERN_TYPE_VALUES.includes(value as ConcernType);
}

export function coerceConcernType(value: unknown): ConcernType {
  return isConcernType(value) ? value : DEFAULT_CONCERN_TYPE;
}

export function getConcernTypeLabelKey(concernType: ConcernType): string {
  return `concernTypeOption.${concernType}`;
}
