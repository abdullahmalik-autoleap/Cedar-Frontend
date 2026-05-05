"use client"; // Client: search input + customer selection state

// ── Imports ──────────────────────────────────────────
import { useEffect, useId, useRef, useState } from "react";

import { MessageSquarePlus, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { cn } from "@/shared/lib/cn";

import type { ChatConversation, CustomerSearchResult } from "../types";

import { useCustomerSearch } from "../hooks/use-customer-search";
import { pickPrimaryMobile } from "../lib/mobile-contact";
import type { SelectedContact } from "../types";
import { CustomerSearchResults } from "./customer-search-results";
import { NewConversationActions } from "./new-conversation-actions";
import { SelectedCustomerPill } from "./selected-customer-pill";

// ── Types ────────────────────────────────────────────
interface NewConversationDialogProps {
  initialSelection?: SelectedContact | null;
  onClose: () => void;
  onConversationStarted: (conversation: ChatConversation) => void;
}

// ── Component ────────────────────────────────────────
export const NewConversationDialog = ({
  initialSelection = null,
  onClose,
  onConversationStarted,
}: NewConversationDialogProps) => {
  const t = useTranslations("messaging");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selected, setSelected] = useState<SelectedContact | null>(initialSelection);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const customerFieldId = useId();
  const messageFieldId = useId();
  const titleId = useId();

  useEffect(() => {
    if (selected) {
      messageRef.current?.focus();
    } else {
      inputRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      const activeElement = document.activeElement;

      if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isFetching } = useCustomerSearch(debouncedQuery);
  const customers = (data?.customers ?? []).filter((c) =>
    c.contactId?.contactInfo.some(
      (info) => (info.contactType === "mobile" || info.contactType === "phone") && info.isActive
    )
  );

  function handleSend() {
    if (!selected || !message.trim() || isSending) return;
    setIsSending(true);
    toast.success(t("toastMessageSent"));
    const mockConversation: ChatConversation = {
      _id: `mock-${Date.now()}`,
      contactId: selected.contact._id,
      contact: selected.contact.value,
      customer: {
        customerId: selected.customer._id,
        fullName: selected.customer.fullName,
      },
      lastChatMessageText: message.trim(),
      lastChatMessageDate: new Date().toISOString(),
      isContactClosed: false,
    };
    onConversationStarted(mockConversation);
    onClose();
    setIsSending(false);
  }

  function handleSelectCustomer(customer: CustomerSearchResult) {
    const contact = pickPrimaryMobile(customer);
    if (!contact) return;

    setSelected({ customer, contact });
    setQuery("");
    setDebouncedQuery("");
  }

  const canSend = selected !== null && message.trim().length > 0 && !isSending;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl dark:border-navy-600 dark:bg-navy-800"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-navy-600">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-4 w-4 text-teal-700" strokeWidth={1.5} />
            <h2 id={titleId} className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t("dialogTitle")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("closeDialogAria")}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-700"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label
              htmlFor={customerFieldId}
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t("customerLabel")}
            </label>

            {selected ? (
              <SelectedCustomerPill
                clearCustomerAriaLabel={t("clearCustomerAria")}
                contact={selected.contact}
                customer={selected.customer}
                onClear={() => setSelected(null)}
              />
            ) : (
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  strokeWidth={1.5}
                />
                <input
                  ref={inputRef}
                  id={customerFieldId}
                  type="text"
                  aria-label={t("customerSearchAria")}
                  placeholder={t("customerSearchPlaceholder")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className={cn(
                    "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400",
                    "focus:border-teal-700 focus:outline-none",
                    "dark:border-navy-600 dark:bg-navy-700 dark:text-slate-100 dark:placeholder:text-slate-500"
                  )}
                />

                <CustomerSearchResults
                  customers={customers}
                  isFetching={isFetching}
                  isVisible={debouncedQuery.length >= 2}
                  onSelectCustomer={handleSelectCustomer}
                />
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor={messageFieldId}
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t("messageLabel")}
            </label>
            <textarea
              ref={messageRef}
              id={messageFieldId}
              aria-label={t("messageAria")}
              rows={4}
              placeholder={t("messagePlaceholder")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={!selected}
              className={cn(
                "w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
                "focus:border-teal-700 focus:outline-none",
                "dark:border-navy-600 dark:bg-navy-700 dark:text-slate-100 dark:placeholder:text-slate-500",
                "disabled:cursor-not-allowed disabled:opacity-40"
              )}
            />
          </div>

          <NewConversationActions
            canSend={canSend}
            isSending={isSending}
            onCancel={onClose}
            onSend={handleSend}
            cancelLabel={t("cancel")}
            sendingLabel={t("sending")}
            sendLabel={t("sendMessage")}
          />
        </div>
      </div>
    </div>
  );
};
