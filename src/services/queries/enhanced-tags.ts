export const enhancedTagKeys = {
  all: ["enhancedTags"] as const,
  list: () => [...enhancedTagKeys.all, "list"] as const,
  detail: (id: string) => [...enhancedTagKeys.all, "detail", id] as const,
};
