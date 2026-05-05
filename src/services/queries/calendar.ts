export const calendarKeys = {
  all: ["calendar"] as const,
  appointments: (filters?: Record<string, unknown>) => [...calendarKeys.all, "appointments", filters] as const,
  appointment: (id: string) => [...calendarKeys.all, "appointment", id] as const,
  requests: () => [...calendarKeys.all, "requests"] as const,
  settings: () => [...calendarKeys.all, "settings"] as const,
};
