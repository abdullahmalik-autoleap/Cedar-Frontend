import type { ChatConversation } from "../types";

interface ConversationUnreadShape extends ChatConversation {
  unreadCount?: number;
  unreadMessages?: number;
  isUnread?: boolean;
  lastChatMessageSenderRole?: "EMPLOYEE" | "CUSTOMER";
  lastMessageSenderRole?: "EMPLOYEE" | "CUSTOMER";
  isReadByReciever?: boolean;
  isLastMessageRead?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}

export function getConversationUnreadCount(conversation: ChatConversation): number {
  const shape = conversation as ConversationUnreadShape;
  if (typeof shape.unreadCount === "number" && shape.unreadCount > 0) {
    return shape.unreadCount;
  }

  if (typeof shape.unreadMessages === "number" && shape.unreadMessages > 0) {
    return shape.unreadMessages;
  }

  if (shape.isUnread === true) {
    return 1;
  }

  const senderRole = shape.lastChatMessageSenderRole ?? shape.lastMessageSenderRole;
  const isCustomerLastMessage = senderRole === "CUSTOMER";
  const isReadFlag =
    typeof shape.isReadByReciever === "boolean"
      ? shape.isReadByReciever
      : typeof shape.isLastMessageRead === "boolean"
        ? shape.isLastMessageRead
        : null;

  if (isCustomerLastMessage && isReadFlag === false) {
    return 1;
  }

  const raw = conversation as unknown;
  if (isRecord(raw)) {
    const nestedCount = raw.metaData;
    if (isRecord(nestedCount) && typeof nestedCount.unreadCount === "number") {
      return Math.max(0, nestedCount.unreadCount);
    }
  }

  return 0;
}

export function getUnreadConversationTotal(conversations: ChatConversation[]): number {
  return conversations.reduce((total, conversation) => {
    if (conversation.isContactClosed) {
      return total;
    }
    const unread = getConversationUnreadCount(conversation);
    return total + (unread > 0 ? 1 : 0);
  }, 0);
}
