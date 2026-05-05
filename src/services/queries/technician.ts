export const techJobKeys = {
  all: ["techJobs"] as const,
  lists: () => [...techJobKeys.all, "list"] as const,
  list: (filters?: Record<string, unknown>) => [...techJobKeys.lists(), filters] as const,
  detail: (id: string) => [...techJobKeys.all, "detail", id] as const,
};

export const techVehicleKeys = {
  all: ["techVehicles"] as const,
  detail: (id: string) => [...techVehicleKeys.all, "detail", id] as const,
  fluids: (vehicleId: string) => [...techVehicleKeys.all, "fluids", vehicleId] as const,
};

export const techInspectionKeys = {
  all: ["techInspections"] as const,
  list: (jobId: string) => [...techInspectionKeys.all, "list", jobId] as const,
  detail: (id: string) => [...techInspectionKeys.all, "detail", id] as const,
  notes: (inspectionId: string) => [...techInspectionKeys.all, "notes", inspectionId] as const,
};

export const techMotorKeys = {
  all: ["techMotor"] as const,
  contentList: (filters?: Record<string, unknown>) => [...techMotorKeys.all, "contentList", filters] as const,
  procedure: (id: string) => [...techMotorKeys.all, "procedure", id] as const,
  specifications: (filters?: Record<string, unknown>) => [...techMotorKeys.all, "specifications", filters] as const,
};

export const techClockKeys = {
  all: ["techClock"] as const,
  status: () => [...techClockKeys.all, "status"] as const,
};

export const techEmployeeKeys = {
  all: ["techEmployee"] as const,
  current: () => [...techEmployeeKeys.all, "current"] as const,
};

export const techNotificationKeys = {
  all: ["techNotifications"] as const,
  list: () => [...techNotificationKeys.all, "list"] as const,
  unread: () => [...techNotificationKeys.all, "unread"] as const,
};

export const techTireStorageKeys = {
  all: ["techTireStorage"] as const,
  locations: () => [...techTireStorageKeys.all, "locations"] as const,
  bins: (locationId: string) => [...techTireStorageKeys.all, "bins", locationId] as const,
  item: (id: string) => [...techTireStorageKeys.all, "item", id] as const,
  sizes: (params?: Record<string, unknown>) => [...techTireStorageKeys.all, "sizes", params] as const,
  brands: () => [...techTireStorageKeys.all, "brands"] as const,
};
