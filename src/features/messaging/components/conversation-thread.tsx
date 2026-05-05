"use client"; // Client: auto-scroll to bottom + open/close interaction

// ── Imports ──────────────────────────────────────────
import { useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { ChatConversation } from "../types";

import { useMessages } from "../hooks/use-messages";
import { useOpenRepairOrders } from "../hooks/use-open-repair-orders";
import { MessageComposer } from "./message-composer";
import { MessageList } from "./message-list";
import { ThreadHeader } from "./thread-header";

// ── Types ────────────────────────────────────────────

interface ConversationThreadProps {
  conversation: ChatConversation;
  onBackToInbox: () => void;
  onConversationRefresh: (conversation: ChatConversation) => void;
  onStatusChange: (isContactClosed: boolean) => void;
}

// ── Component ────────────────────────────────────────

export const ConversationThread = ({
  conversation,
  onBackToInbox,
  onConversationRefresh,
  onStatusChange,
}: ConversationThreadProps) => {
  const t = useTranslations("messaging");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messageLimit, setMessageLimit] = useState(50);
  const [isTogglePending, setIsTogglePending] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const { data, isLoading } = useMessages({
    contactId: conversation.contactId,
    customerId: conversation.customer.customerId,
    limit: messageLimit,
  });

  useEffect(() => {
    if (!data?.conversation) return;
    onConversationRefresh(data.conversation);
  }, [data?.conversation, onConversationRefresh]);

  const messages = [...(data?.records ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  useEffect(() => {
    setMessageLimit(50);
  }, [conversation._id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [conversation._id]);

  const lastMessageId = messages[messages.length - 1]?._id ?? null;
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        node.scrollTop = node.scrollHeight;
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [lastMessageId, isLoading]);

  function handleToggleConversation() {
    if (isTogglePending) return;
    setIsTogglePending(true);
    if (conversation.isContactClosed) {
      toast.success(t("toastReopened"));
      onStatusChange(false);
    } else {
      toast.success(t("toastClosed"));
      onStatusChange(true);
    }
    setIsTogglePending(false);
  }

  function handleRetryMessage(_text: string) {
    if (isRetrying) return;
    setIsRetrying(true);
    toast.error(t("composerClosedHint"));
    setIsRetrying(false);
  }

  const totalRecords = data?.metaData.totalRecords ?? messages.length;
  const canLoadOlder = totalRecords > messageLimit;
  const canSendSms = true;
  const vehicleLabel: string | null = null;

  const openRepairOrdersQuery = useOpenRepairOrders({
    customerId: conversation.customer.customerId,
  });
  const openRepairOrders = openRepairOrdersQuery.data ?? [];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <ThreadHeader
        canSendSms={canSendSms}
        contact={conversation.contact}
        customerId={conversation.customer.customerId}
        customerName={conversation.customer.fullName}
        isContactClosed={conversation.isContactClosed}
        isTogglePending={isTogglePending}
        onBackToInbox={onBackToInbox}
        onToggleConversation={handleToggleConversation}
        openRepairOrders={openRepairOrders}
        vehicleLabel={vehicleLabel}
      />

      {/* Messages */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        className="flex-1 overflow-y-auto px-5 py-4"
      >
        <MessageList
          isLoading={isLoading}
          isRetrying={isRetrying}
          messages={messages}
          onLoadOlder={canLoadOlder ? () => setMessageLimit((previous) => previous + 50) : null}
          onRetryMessage={(message) => {
            if (!message.text.trim()) return;
            handleRetryMessage(message.text.trim());
          }}
        />
      </div>

      <MessageComposer
        contactId={conversation.contactId}
        customerId={conversation.customer.customerId}
        isContactClosed={conversation.isContactClosed || !canSendSms}
      />
    </div>
  );
};
