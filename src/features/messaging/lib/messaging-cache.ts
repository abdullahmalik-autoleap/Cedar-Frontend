import type {
  ChatConversation,
  ChatConversationListResponse,
  ChatMessage,
  ChatMessagesListResponse,
  ChatMessageStatus,
} from "../types";

export function upsertMessage(
  oldData: ChatMessagesListResponse | undefined,
  nextMessage: ChatMessage
): ChatMessagesListResponse | undefined {
  if (!oldData) return oldData;
  const existingIndex = oldData.records.findIndex((message) => message._id === nextMessage._id);
  if (existingIndex >= 0) {
    const records = [...oldData.records];
    records[existingIndex] = { ...records[existingIndex], ...nextMessage };
    return { ...oldData, records };
  }

  return {
    ...oldData,
    records: [...oldData.records, nextMessage],
  };
}

export function upsertConversation(
  oldData: ChatConversationListResponse | undefined,
  conversation: ChatConversation
): ChatConversationListResponse | undefined {
  if (!oldData) return oldData;
  const existingIndex = oldData.records.findIndex((item) => item._id === conversation._id);
  if (existingIndex >= 0) {
    const records = [...oldData.records];
    records[existingIndex] = { ...records[existingIndex], ...conversation };
    return { ...oldData, records };
  }
  return { ...oldData, records: [conversation, ...oldData.records] };
}

export function patchConversationFromMessage(
  oldData: ChatConversationListResponse | undefined,
  message: ChatMessage
): ChatConversationListResponse | undefined {
  if (!oldData) return oldData;
  const existingIndex = oldData.records.findIndex(
    (conversation) => conversation.contactId === message.contactId
  );
  if (existingIndex < 0) return oldData;

  const records = [...oldData.records];
  const current = records[existingIndex];
  if (!current) return oldData;
  const updated: ChatConversation = {
    ...current,
    lastChatMessageDate: message.createdAt,
    lastChatMessageId: message._id,
    lastChatMessageText: message.text,
    updatedAt: message.updatedAt,
  };
  records.splice(existingIndex, 1);
  records.unshift(updated);
  return { ...oldData, records };
}

export function patchMessageStatus(
  oldData: ChatMessagesListResponse | undefined,
  messageId: string,
  status: ChatMessageStatus
): ChatMessagesListResponse | undefined {
  if (!oldData) return oldData;
  const existingIndex = oldData.records.findIndex((message) => message._id === messageId);
  if (existingIndex < 0) return oldData;
  const records = [...oldData.records];
  const current = records[existingIndex];
  if (!current) return oldData;
  records[existingIndex] = {
    ...current,
    status,
    updatedAt: new Date().toISOString(),
  };
  return { ...oldData, records };
}
