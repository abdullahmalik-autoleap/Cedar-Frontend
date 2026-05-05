// ── Messaging feature types ──────────────────────────
// Previously imported from @/services/api/types. Inlined here after the
// services layer was removed so the UI can render with mock data.

export type ConversationFilter = "all" | "open" | "closed";

export type ChatMessageStatus =
  | "SENT"
  | "DELIVERED"
  | "FAILED"
  | "UNDELIVERED"
  | "SENT_INTERNALLY";

export interface ChatConversation {
  _id: string;
  contactId: string;
  contact: string;
  customer: {
    customerId: string;
    fullName: string;
    isFleetCustomer?: boolean;
  };
  lastChatMessageText: string;
  lastChatMessageDate: string;
  lastChatMessageId?: string;
  isContactClosed: boolean;
  updatedAt?: string;
}

export interface ChatMessage {
  _id: string;
  contactId: string;
  customerId?: string;
  text: string;
  senderRole: "EMPLOYEE" | "CUSTOMER";
  createdAt: string;
  updatedAt?: string;
  status: ChatMessageStatus;
  isReadByReciever: boolean;
  isStatusMessage?: boolean;
  employee?: {
    employeeId: string;
    fullName: string;
  };
  customer?: {
    customerId?: string;
  };
}

export interface ChatConversationListResponse {
  records: ChatConversation[];
}

export interface ChatMessagesListResponse {
  records: ChatMessage[];
  conversation?: ChatConversation;
  metaData: {
    totalRecords: number;
  };
}

export interface CustomerContactInfo {
  _id: string;
  contactType: "mobile" | "phone" | "email" | string;
  value: string;
  isActive: boolean;
  isPrimary: boolean;
  isOperationalNotifEnabled?: boolean;
  isMarketingNotifEnabled?: boolean;
}

export interface CustomerSearchResult {
  _id: string;
  fullName: string;
  contactId?: {
    contactInfo: CustomerContactInfo[];
  };
}

export interface CustomerSearchResponse {
  customers: CustomerSearchResult[];
}

export interface ConversationFilterOption {
  value: ConversationFilter;
  label: string;
}

export interface SelectedContact {
  customer: CustomerSearchResult;
  contact: CustomerContactInfo;
}
