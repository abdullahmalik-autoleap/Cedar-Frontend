export const messagingKeys = {
  all: ["messaging"] as const,
  conversations: () => [...messagingKeys.all, "conversations"] as const,
  conversation: (id: string) => [...messagingKeys.all, "conversation", id] as const,
  messages: (conversationId: string) => [...messagingKeys.all, "messages", conversationId] as const,
  unread: () => [...messagingKeys.all, "unread"] as const,
};
