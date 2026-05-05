"use client"; // Client: search input state + grouped inbox interactions

// ── Imports ──────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from "react";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import {
  ButtonStyleContext,
  FORCE_3D_BUTTON_STYLE,
} from "@/shared/providers/button-style-provider";

import type { ChatConversation, ConversationFilter } from "../types";

import { useConversations } from "../hooks/use-conversations";
import { useCustomerSearch } from "../hooks/use-customer-search";
import { useMessagingShortcuts } from "../hooks/use-messaging-shortcuts";
import { getActiveMobileContacts } from "../lib/mobile-contact";
import { getConversationUnreadCount } from "../lib/unread-count";
import type { SelectedContact } from "../types";
import { BulkSelectActionBar } from "./bulk-select-action-bar";
import { ConversationListBody } from "./conversation-list-body";
import { InboxSearch } from "./inbox-search";
import { ListFilters } from "./list-filters";

// ── Types ────────────────────────────────────────────
interface ConversationListPanelProps {
  selectedId: string | null;
  onSelect: (conversation: ChatConversation) => void;
  onNewConversation: (preselect?: SelectedContact) => void;
}

// ── Component ────────────────────────────────────────
export const ConversationListPanel = ({
  selectedId,
  onSelect,
  onNewConversation,
}: ConversationListPanelProps) => {
  const t = useTranslations("messaging");
  const [filter, setFilter] = useState<ConversationFilter>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [isBulkSelectMode, setIsBulkSelectMode] = useState(false);
  const [selectedConversationIds, setSelectedConversationIds] = useState<Set<string>>(new Set());
  const [isBulkClosePending, setIsBulkClosePending] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useConversations(filter, search);
  const conversations = data?.records ?? [];

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: customerSearchData, isFetching: isCustomerSearching } =
    useCustomerSearch(debouncedSearch);

  const existingCustomerIds = useMemo(
    () => new Set(conversations.map((conversation) => conversation.customer.customerId)),
    [conversations]
  );

  const newConversationCandidates = useMemo(() => {
    if (debouncedSearch.length < 2) return [];
    const customers = customerSearchData?.customers ?? [];
    return customers.filter((customer) => {
      if (existingCustomerIds.has(customer._id)) return false;
      return getActiveMobileContacts(customer).length > 0;
    });
  }, [customerSearchData, debouncedSearch, existingCustomerIds]);

  function handleNewConversationSelect(selection: SelectedContact) {
    setSearch("");
    setDebouncedSearch("");
    onNewConversation(selection);
  }

  function handleBulkClose() {
    const selected = conversations.filter((c) => selectedConversationIds.has(c._id));
    if (selected.length === 0 || isBulkClosePending) return;
    setIsBulkClosePending(true);
    toast.success(t("toastBulkClosed"));
    setSelectedConversationIds(new Set());
    setIsBulkSelectMode(false);
    setIsBulkClosePending(false);
  }

  const unreadByConversationId = useMemo(
    () =>
      new Map(
        conversations.map((conversation) => [
          conversation._id,
          getConversationUnreadCount(conversation),
        ])
      ),
    [conversations]
  );

  const contactCountByCustomerId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const conversation of conversations) {
      const customerId = conversation.customer.customerId;
      counts.set(customerId, (counts.get(customerId) ?? 0) + 1);
    }
    return counts;
  }, [conversations]);

  const awaitingReplyConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) =>
          !conversation.isContactClosed &&
          (unreadByConversationId.get(conversation._id) ?? 0) > 0
      ),
    [conversations, unreadByConversationId]
  );

  const readConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) =>
          !conversation.isContactClosed &&
          (unreadByConversationId.get(conversation._id) ?? 0) === 0
      ),
    [conversations, unreadByConversationId]
  );

  const closedConversations = useMemo(
    () => conversations.filter((conversation) => conversation.isContactClosed),
    [conversations]
  );
  const orderedConversations = useMemo(
    () => [...awaitingReplyConversations, ...readConversations, ...closedConversations],
    [awaitingReplyConversations, readConversations, closedConversations]
  );

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useMessagingShortcuts({
    getSearchInput: () => dropdownRef.current?.querySelector("input") ?? null,
    onSelectConversation: onSelect,
    orderedConversations,
    selectedId,
  });

  function handleToggleSelect(conversationId: string) {
    setSelectedConversationIds((previous) => {
      const next = new Set(previous);
      if (next.has(conversationId)) {
        next.delete(conversationId);
      } else {
        next.add(conversationId);
      }
      return next;
    });
  }

  return (
    <div className="flex h-full min-h-0 w-full shrink-0 flex-col border-r border-slate-200 bg-white md:w-96 dark:border-navy-600 dark:bg-navy-800">
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4 dark:border-navy-600">
        <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("title")}</h1>
        <Button
          variant="outline"
          size="xs"
          onClick={() => {
            setIsBulkSelectMode((previous) => !previous);
            setSelectedConversationIds(new Set());
          }}
        >
          {isBulkSelectMode ? t("bulkCancel") : t("bulkSelect")}
        </Button>
      </div>

      <div
        ref={dropdownRef}
        className="flex shrink-0 flex-col gap-2 border-b border-slate-200 px-3 py-2 dark:border-navy-600"
      >
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <InboxSearch onChange={setSearch} value={search} />
          </div>
          <ButtonStyleContext.Provider value={FORCE_3D_BUTTON_STYLE}>
            <Button
              size="sm"
              iconOnly
              variant="primary"
              onClick={() => onNewConversation()}
              aria-label={t("newConversationAria")}
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </ButtonStyleContext.Provider>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("awaitingReplyCount", { count: awaitingReplyConversations.length })}
          </p>
          <ListFilters
            filter={filter}
            filterOpen={filterOpen}
            onToggleOpen={() => setFilterOpen((open) => !open)}
            onUpdateFilter={(nextFilter) => {
              setFilter(nextFilter);
              setFilterOpen(false);
            }}
          />
        </div>
      </div>

      {isBulkSelectMode ? (
        <BulkSelectActionBar
          isPending={isBulkClosePending}
          onBulkClose={handleBulkClose}
          selectedCount={selectedConversationIds.size}
        />
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto">
        <ConversationListBody
          awaitingReplyConversations={awaitingReplyConversations}
          closedConversations={closedConversations}
          contactCountByCustomerId={contactCountByCustomerId}
          hasSearchQuery={Boolean(search)}
          isBulkSelectMode={isBulkSelectMode}
          isCustomerSearching={isCustomerSearching}
          isLoading={isLoading}
          newConversationCandidates={newConversationCandidates}
          onNewConversationSelect={handleNewConversationSelect}
          onSelect={onSelect}
          onToggleSelect={handleToggleSelect}
          readConversations={readConversations}
          selectedConversationIds={selectedConversationIds}
          selectedId={selectedId}
          totalConversations={conversations.length}
          unreadByConversationId={unreadByConversationId}
        />
      </div>
    </div>
  );
};
