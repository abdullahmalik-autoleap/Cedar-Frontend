"use client"; // Client: renders grouped conversation rows + loading/empty states

// ── Imports ──────────────────────────────────────────
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import type { ChatConversation, CustomerSearchResult, SelectedContact } from "../types";
import { ConversationRowGroup } from "./conversation-row-group";
import { NewConversationResults } from "./new-conversation-results";

// ── Types ────────────────────────────────────────────

interface ConversationListBodyProps {
  awaitingReplyConversations: ChatConversation[];
  closedConversations: ChatConversation[];
  contactCountByCustomerId: Map<string, number>;
  hasSearchQuery: boolean;
  isBulkSelectMode: boolean;
  isCustomerSearching: boolean;
  isLoading: boolean;
  newConversationCandidates: CustomerSearchResult[];
  onNewConversationSelect: (selection: SelectedContact) => void;
  onSelect: (conversation: ChatConversation) => void;
  onToggleSelect: (conversationId: string) => void;
  readConversations: ChatConversation[];
  selectedConversationIds: Set<string>;
  selectedId: string | null;
  totalConversations: number;
  unreadByConversationId: Map<string, number>;
}

// ── Component ────────────────────────────────────────

export const ConversationListBody = ({
  awaitingReplyConversations,
  closedConversations,
  contactCountByCustomerId,
  hasSearchQuery,
  isBulkSelectMode,
  isCustomerSearching,
  isLoading,
  newConversationCandidates,
  onNewConversationSelect,
  onSelect,
  onToggleSelect,
  readConversations,
  selectedConversationIds,
  selectedId,
  totalConversations,
  unreadByConversationId,
}: ConversationListBodyProps) => {
  const t = useTranslations("messaging");

  if (isLoading) {
    return (
      <div className="flex flex-col gap-0">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="border-b border-slate-200 px-4 py-3 dark:border-navy-600">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-100 dark:bg-navy-600" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-navy-600" />
                <div className="h-2.5 w-full animate-pulse rounded bg-slate-100 dark:bg-navy-600" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (totalConversations === 0 && newConversationCandidates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-navy-600">
          <Search className="h-5 w-5 text-slate-400" strokeWidth={1.5} />
        </div>
        <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
          {t("emptyListTitle")}
        </p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          {hasSearchQuery ? t("emptyListSearchHint") : t("emptyListStartHint")}
        </p>
      </div>
    );
  }

  return (
    <>
      <ConversationRowGroup
        contactCountByCustomerId={contactCountByCustomerId}
        isBulkSelectMode={isBulkSelectMode}
        selectedConversationIds={selectedConversationIds}
        selectedId={selectedId}
        titleKey="groupAwaitingReply"
        unreadByConversationId={unreadByConversationId}
        conversations={awaitingReplyConversations}
        onSelect={onSelect}
        onToggleSelect={onToggleSelect}
      />
      <ConversationRowGroup
        contactCountByCustomerId={contactCountByCustomerId}
        isBulkSelectMode={isBulkSelectMode}
        selectedConversationIds={selectedConversationIds}
        selectedId={selectedId}
        titleKey="groupRead"
        unreadByConversationId={unreadByConversationId}
        conversations={readConversations}
        onSelect={onSelect}
        onToggleSelect={onToggleSelect}
      />
      <ConversationRowGroup
        contactCountByCustomerId={contactCountByCustomerId}
        isBulkSelectMode={isBulkSelectMode}
        selectedConversationIds={selectedConversationIds}
        selectedId={selectedId}
        titleKey="groupClosed"
        unreadByConversationId={unreadByConversationId}
        conversations={closedConversations}
        onSelect={onSelect}
        onToggleSelect={onToggleSelect}
      />
      <NewConversationResults
        customers={newConversationCandidates}
        isFetching={isCustomerSearching}
        onSelect={onNewConversationSelect}
      />
    </>
  );
};
