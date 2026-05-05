"use client"; // Client: uses useState, useEffect, form state, portal

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { FeatureKey, track } from "@/shared/lib/analytics";
import { useLocation } from "@/shared/providers/location-provider";

import type { CustomerSearchResult, ReviewReminderPayload } from "@/features/reviews/types";

import { useCustomerSearch, useReviewConfiguration, useSendReviewRequest } from "@/features/reviews/hooks/use-reviews";
import {
  buildDefaultReminderMessage,
  buildRecipients,
  DEFAULT_REMINDERS,
  getContactDisplay,
} from "@/features/reviews/lib/review-request-helpers";
import type { ReminderState } from "@/features/reviews/lib/review-request-helpers";

import { CustomerSearchField } from "./customer-search-field";
import { NotificationSection } from "./notification-section";
import { ReminderSection } from "./reminder-section";

// ── Types ─────────────────────────────────────────────

interface SendReviewRequestModalProps {
  open: boolean;
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

// ── Component ─────────────────────────────────────────

export const SendReviewRequestModal = ({
  open,
  onClose,
  companyId,
  shopId,
  locationLoading,
}: SendReviewRequestModalProps) => {
  const t = useTranslations("reviews");
  const { shops, selectedShopId } = useLocation();
  const shopName = shops.find((s) => s._id === selectedShopId)?.name ?? "";

  const configQuery = useReviewConfiguration(companyId, shopId, locationLoading, open);
  const config = configQuery.data;

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchResult | null>(null);
  const [customerQuery, setCustomerQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [language, setLanguage] = useState<"EN" | "FR">("EN");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isEmail, setIsEmail] = useState(false);
  const [isSMS, setIsSMS] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderSameContacts, setReminderSameContacts] = useState(true);
  const [reminders, setReminders] = useState<ReminderState[]>(DEFAULT_REMINDERS);
  const [editingNotification, setEditingNotification] = useState(false);
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");

  const debouncedQuery = useDebouncedValue(customerQuery, 350);
  const searchQuery = useCustomerSearch(debouncedQuery, companyId, shopId, !selectedCustomer && open);
  const customers = searchQuery.data?.customers ?? [];
  const sendMutation = useSendReviewRequest(companyId, shopId);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const name = shopName || "your shop";
    setSubject(`${name} - Review Request`);
    setMessage(
      `Hi [customer_first_name],\n\nThank you for choosing ${name}.\n\nWe are always looking for ways to improve and your feedback is essential. If you can spare a minute, please click the link below to leave us a review. We would greatly appreciate it!`
    );
    setReminders((prev) =>
      prev.map((r) => ({ ...r, message: buildDefaultReminderMessage(name, "[customer_first_name]") }))
    );
  }, [shopName]);

  useEffect(() => {
    if (!config) return;
    const gReview = config.review?.googleReview;
    if (gReview?.reminders) {
      setReminders(
        gReview.reminders.map((r, i) => ({
          expanded: false,
          message: buildDefaultReminderMessage(shopName, "[customer_first_name]"),
          day: r.day,
          time: r.time,
          label: i === 0 ? "next day" : `${r.day} days`,
        }))
      );
    }
    if (gReview?.reviewReminder !== undefined) setReminderEnabled(gReview.reviewReminder);
  }, [config, shopName]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  function handleClose() {
    setSelectedCustomer(null);
    setCustomerQuery("");
    setShowDropdown(false);
    setEditingNotification(false);
    setEditEmail("");
    setEditPhone("");
    sendMutation.reset();
    onClose();
  }

  function handleSelectCustomer(c: CustomerSearchResult) {
    setSelectedCustomer(c);
    setCustomerQuery("");
    setShowDropdown(false);
    if (c.preferredLanguage === "FR") setLanguage("FR");
    else setLanguage("EN");

    const firstName = c.fullName.trim().split(" ")[0] ?? c.fullName;
    const name = shopName || "your shop";
    setSubject((prev) => prev.replace(/\[customer_first_name\]/g, firstName));
    setMessage((prev) => prev.replace(/\[customer_first_name\]/g, firstName));
    setReminders((prev) =>
      prev.map((r) => ({ ...r, message: buildDefaultReminderMessage(name, firstName) }))
    );
  }

  function handleClearCustomer() {
    const prev = selectedCustomer;
    setSelectedCustomer(null);
    setCustomerQuery("");
    if (prev) {
      const firstName = prev.fullName.trim().split(" ")[0] ?? prev.fullName;
      const re = new RegExp(firstName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
      setSubject((s) => s.replace(re, "[customer_first_name]"));
      setMessage((m) => m.replace(re, "[customer_first_name]"));
      setReminders((rs) =>
        rs.map((r) => ({ ...r, message: r.message.replace(re, "[customer_first_name]") }))
      );
    }
    setTimeout(() => searchRef.current?.focus(), 0);
  }

  function updateReminder(idx: number, patch: Partial<ReminderState>) {
    setReminders((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  function handleSend() {
    if (!selectedCustomer) return;
    const grl = config?.review?.googleReview?.GRL ?? "";
    const baseRecipients = buildRecipients(selectedCustomer, isEmail, isSMS);
    const recipients = baseRecipients.map((r) => ({
      ...r,
      value: r.type === "email" && editEmail ? editEmail : r.type === "sms" && editPhone ? editPhone : r.value,
    }));

    const reminderPayloads: ReviewReminderPayload[] = reminders.map((r) => ({
      message: r.message,
      day: r.day,
      time: r.time || new Date().toISOString(),
      primary: true,
      label: r.label,
    }));

    sendMutation.mutate(
      {
        subject,
        contents: message,
        smsContents: message,
        isEmail,
        isSMS,
        manualReviewRequest: false,
        autoleapRatingReview: config?.review?.googleReview?.autoleapRatingReview ?? true,
        minRating: config?.review?.googleReview?.minRating ?? 3,
        reviewReminder: reminderEnabled,
        receiptAttach: false,
        invoiceAttach: false,
        reviewAttach: true,
        reminders: reminderPayloads,
        appreciationDialogNote: config?.review?.googleReview?.appreciationDialogNote ?? null,
        GRL: grl,
        recipients,
        reminderRecipients: reminderSameContacts ? recipients : [],
        customer: {
          customerId: String(selectedCustomer._id),
          fullName: selectedCustomer.fullName,
          email: selectedCustomer.email ?? "",
          companyName: selectedCustomer.companyName ?? "",
          isFleetCustomer: selectedCustomer.isFleetCustomer ?? false,
          phone: selectedCustomer.phone ?? "",
          phone2: selectedCustomer.phone2 ?? "",
        },
      },
      {
        onSuccess: () => {
          track("reviews.review_request_sent", {
            action: "review_request_sent",
            channel: isEmail && isSMS ? "email_sms" : isEmail ? "email" : "sms",
            company_id: companyId ?? undefined,
            feature: FeatureKey.REVIEWS,
            shop_id: shopId ?? undefined,
          });
          toast.success(t("sendRequestSuccess"));
          handleClose();
        },
        onError: () => {
          toast.error(t("sendRequestError"));
        },
      }
    );
  }

  if (!open) return null;

  const noEmail = t("sendRequestNoEmail");
  const noPhone = t("sendRequestNoPhone");
  const emailContact = getContactDisplay(selectedCustomer, "email", noEmail);
  const phoneContact = getContactDisplay(selectedCustomer, "phone", noPhone);

  const modal = (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 px-4 py-10"
      role="dialog"
      aria-modal="true"
      aria-label={t("sendRequestTitle")}
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-hidden onClick={handleClose} />

      <div className="relative z-10 w-full max-w-4xl rounded-xl bg-white shadow-2xl dark:bg-[#0C1222]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-[#243044]">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("sendRequestTitle")}</h2>
          <button
            type="button"
            aria-label={t("sendRequestClose")}
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1A2234] dark:hover:text-slate-300"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-col md:flex-row">
          {/* LEFT — form */}
          <div className="flex-1 space-y-5 border-r border-slate-100 px-6 py-5 dark:border-[#243044]">
            <CustomerSearchField
              selectedCustomer={selectedCustomer}
              customerQuery={customerQuery}
              onCustomerQueryChange={setCustomerQuery}
              showDropdown={showDropdown}
              onShowDropdown={setShowDropdown}
              language={language}
              onToggleLanguage={() => setLanguage((l) => (l === "EN" ? "FR" : "EN"))}
              onSelectCustomer={handleSelectCustomer}
              onClearCustomer={handleClearCustomer}
              searchRef={searchRef}
              customers={customers}
              isSearching={searchQuery.isLoading}
              debouncedQueryLength={debouncedQuery.length}
              t={t}
            />

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t("sendRequestSubjectLabel")}<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t("sendRequestMessageLabel")}<span className="text-red-500">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={7}
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-100"
              />
            </div>

            {sendMutation.isError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {t("sendRequestError")}
              </p>
            )}
          </div>

          {/* RIGHT — notification + reminder */}
          <div className="w-full space-y-0 divide-y divide-slate-100 md:w-80 dark:divide-[#243044]">
            <NotificationSection
              isEmail={isEmail}
              onToggleEmail={() => setIsEmail((v) => !v)}
              isSMS={isSMS}
              onToggleSms={() => setIsSMS((v) => !v)}
              editingNotification={editingNotification}
              onStartEditing={() => {
                setEditEmail(emailContact === noEmail ? "" : emailContact);
                setEditPhone(phoneContact === noPhone ? "" : phoneContact);
                setEditingNotification(true);
              }}
              onStopEditing={() => setEditingNotification(false)}
              editEmail={editEmail}
              onEditEmailChange={setEditEmail}
              editPhone={editPhone}
              onEditPhoneChange={setEditPhone}
              emailContact={emailContact}
              phoneContact={phoneContact}
              t={t}
            />
            <ReminderSection
              reminderEnabled={reminderEnabled}
              onToggleReminder={() => setReminderEnabled((v) => !v)}
              reminderSameContacts={reminderSameContacts}
              onToggleSameContacts={setReminderSameContacts}
              reminders={reminders}
              onUpdateReminder={updateReminder}
              onExpandAll={() => setReminders((prev) => prev.map((r) => ({ ...r, expanded: true })))}
              emailContact={emailContact}
              phoneContact={phoneContact}
              t={t}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-[#243044]">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#0C1222] dark:text-slate-300"
          >
            {t("sendRequestClose")}
          </button>
          <button
            type="button"
            disabled={!selectedCustomer || !subject || !message || (!isEmail && !isSMS) || sendMutation.isPending}
            onClick={handleSend}
            className="rounded-full bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sendMutation.isPending ? t("sendRequestSending") : t("sendRequestSend")}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};
