"use client"; // Client: grouped rendering with row click handlers

import { useTranslations } from "next-intl";

import type { ChatConversation } from "../types";

import { ConversationRow } from "./conversation-row";

interface ConversationRowGroupProps {
  contactCountByCustomerId: Map<string, number>;
  isBulkSelectMode: boolean;
  selectedConversationIds: Set<string>;
  selectedId: string | null;
  titleKey: "groupAwaitingReply" | "groupRead" | "groupClosed";
  unreadByConversationId: Map<string, number>;
  conversations: ChatConversation[];
  onSelect: (conversation: ChatConversation) => void;
  onToggleSelect: (conversationId: string) => void;
}

export const ConversationRowGroup = ({
  contactCountByCustomerId,
  isBulkSelectMode,
  selectedConversationIds,
  selectedId,
  titleKey,
  unreadByConversationId,
  conversations,
  onSelect,
  onToggleSelect,
}: ConversationRowGroupProps) => {
  const t = useTranslations("messaging");

  if (conversations.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-slate-200 dark:border-navy-600">
      <header className="sticky top-0 z-10 bg-white/95 px-4 py-1.5 backdrop-blur dark:bg-navy-800/95">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t(titleKey)}
        </p>
      </header>
      {conversations.map((conversation) => (
        <ConversationRow
          contactCount={
            contactCountByCustomerId.get(conversation.customer.customerId) ?? 1
          }
          isBulkSelectMode={isBulkSelectMode}
          isChecked={selectedConversationIds.has(conversation._id)}
          isSelected={selectedId === conversation._id}
          key={conversation._id}
          conversation={conversation}
          onSelect={onSelect}
          onToggleSelect={onToggleSelect}
          unreadCount={unreadByConversationId.get(conversation._id) ?? 0}
        />
      ))}
    </section>
  );
};
