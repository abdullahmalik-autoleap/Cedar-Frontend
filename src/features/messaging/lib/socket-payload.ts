import type {
  ChatConversation,
  ChatMessage,
  ChatMessageStatus,
} from "../types";

export interface ChatPayloadRecord {
  conversation?: ChatConversation;
  conversationId?: string;
  contactId?: string;
  customerId?: string;
  customer?: { customerId?: string };
  message?: unknown;
  messages?: unknown[];
  status?: ChatMessageStatus;
  messageId?: string;
  _id?: string;
  senderRole?: "EMPLOYEE" | "CUSTOMER";
  text?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export const MESSAGING_EVENT_KEYWORDS = ["chat", "message", "conversation", "sms"];

function isRecord(value: unknown): value is ChatPayloadRecord {
  return value !== null && typeof value === "object";
}

export function toRecord(value: unknown): ChatPayloadRecord | null {
  return isRecord(value) ? value : null;
}

export function isChatMessage(value: unknown): value is ChatMessage {
  if (!isRecord(value)) return false;
  return (
    typeof value._id === "string" &&
    typeof value.contactId === "string" &&
    typeof value.senderRole === "string" &&
    (typeof value.text === "string" || value.text === null || value.text === undefined) &&
    typeof value.createdAt === "string"
  );
}

export function isChatConversation(value: unknown): value is ChatConversation {
  if (!isRecord(value)) return false;
  return (
    typeof value._id === "string" &&
    typeof value.contactId === "string" &&
    typeof value.contact === "string" &&
    isRecord(value.customer) &&
    typeof value.customer.customerId === "string" &&
    typeof value.customer.fullName === "string"
  );
}

function readNestedMessageContactId(message: unknown): unknown {
  if (!message || typeof message !== "object") return undefined;
  return (message as { contactId?: unknown }).contactId;
}

function readNestedMessageCustomerId(message: unknown): unknown {
  if (!message || typeof message !== "object") return undefined;
  const customer = (message as { customer?: { customerId?: unknown } }).customer;
  return customer?.customerId;
}

export function resolveContactId(payload: ChatPayloadRecord): string | null {
  const raw = payload.contactId ?? readNestedMessageContactId(payload.message);
  return typeof raw === "string" && raw.length > 0 ? raw : null;
}

export function resolveCustomerId(payload: ChatPayloadRecord): string | null {
  const direct = payload.customerId;
  if (typeof direct === "string" && direct.length > 0) return direct;

  const nested =
    payload.customer?.customerId ?? readNestedMessageCustomerId(payload.message);
  return typeof nested === "string" && nested.length > 0 ? nested : null;
}

export function maybeExtractMessage(payload: ChatPayloadRecord): ChatMessage | null {
  if (payload.message && isChatMessage(payload.message)) {
    return { ...payload.message, text: payload.message.text ?? "" };
  }
  if (isChatMessage(payload)) return { ...payload, text: payload.text ?? "" };
  if (Array.isArray(payload.messages)) {
    const candidate = payload.messages.find((msg) => isChatMessage(msg));
    if (!candidate) return null;
    return { ...candidate, text: candidate.text ?? "" };
  }
  return null;
}

export function isMessagingEventName(eventName: string): boolean {
  const normalized = eventName.toLowerCase();
  return MESSAGING_EVENT_KEYWORDS.some((keyword) => normalized.includes(keyword));
}
