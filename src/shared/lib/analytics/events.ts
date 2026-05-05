export const FeatureKey = {
  AUTH: "auth",
  COMMAND_CENTER: "command_center",
  CALENDAR: "calendar",
  WORK_BOARD: "work_board",
  REPAIR_ORDERS: "repair_orders",
  CUSTOMERS: "customers",
  CATALOG: "catalog",
  INVENTORY: "inventory",
  ACCOUNTS_PAYABLE: "accounts_payable",
  REVIEWS: "reviews",
  REPORTS: "reports",
  SETTINGS: "settings",
  MESSAGING: "messaging",
  TECHNICIAN: "technician",
} as const;

export type FeatureKey = (typeof FeatureKey)[keyof typeof FeatureKey];
