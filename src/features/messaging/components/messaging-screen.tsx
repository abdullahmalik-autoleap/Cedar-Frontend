"use client"; // Client: selected conversation state + new conversation dialog

// ── Imports ──────────────────────────────────────────
import { useState } from "react";

import { MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";

import { AppBottomSheet } from "@/shared/components/ui/app-bottom-sheet";
import { cn } from "@/shared/lib/cn";

import type { ChatConversation } from "../types";

import { useMessagingSocket } from "../hooks/use-messaging-socket";
import type { SelectedContact } from "../types";
import { ConversationListPanel } from "./conversation-list-panel";
import { ConversationThread } from "./conversation-thread";
import { NewConversationDialog } from "./new-conversation-dialog";
import { ThreadContextRail } from "./thread-context-rail";

// ── Component ────────────────────────────────────────

export const MessagingScreen = () => {
  useMessagingSocket();
  const t = useTranslations("messaging");
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [dialogPreselect, setDialogPreselect] = useState<SelectedContact | null>(null);
  const [showMobileDetails, setShowMobileDetails] = useState(false);

  function handleOpenNewConversation(preselect?: SelectedContact) {
    setDialogPreselect(preselect ?? null);
    setShowNewDialog(true);
  }

  function handleCloseNewConversation() {
    setShowNewDialog(false);
    setDialogPreselect(null);
  }

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      {/* Left panel — conversation list */}
      <div className={cn("flex min-h-0", selectedConversation ? "hidden md:flex" : "flex")}>
        <ConversationListPanel
          selectedId={selectedConversation?._id ?? null}
          onSelect={setSelectedConversation}
          onNewConversation={handleOpenNewConversation}
        />
      </div>

      {/* Right panel — thread or empty state */}
      <div
        className={cn(
          "flex flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-navy-900",
          selectedConversation ? "flex" : "hidden md:flex"
        )}
      >
        {selectedConversation ? (
          <ConversationThread
            conversation={selectedConversation}
            onConversationRefresh={(conversation) => setSelectedConversation(conversation)}
            onBackToInbox={() => setSelectedConversation(null)}
            onStatusChange={(isClosed) =>
              setSelectedConversation((prev) =>
                prev ? { ...prev, isContactClosed: isClosed } : null
              )
            }
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-200 dark:bg-navy-800 dark:ring-navy-600">
              <MessageSquare className="h-6 w-6 text-slate-400" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("emptyThreadTitle")}
              </p>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {t("emptyThreadBody")}
              </p>
            </div>
          </div>
        )}
      </div>
      {selectedConversation ? (
        <ThreadContextRail conversation={selectedConversation} />
      ) : null}
      {selectedConversation ? (
        <button
          type="button"
          onClick={() => setShowMobileDetails(true)}
          className="fixed bottom-6 right-4 z-30 rounded-full bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-lg xl:hidden"
        >
          {t("details")}
        </button>
      ) : null}

      {/* New conversation dialog */}
      {showNewDialog && (
        <NewConversationDialog
          initialSelection={dialogPreselect}
          onClose={handleCloseNewConversation}
          onConversationStarted={(conversation) => setSelectedConversation(conversation)}
        />
      )}
      <AppBottomSheet
        open={showMobileDetails && selectedConversation !== null}
        onDismiss={() => setShowMobileDetails(false)}
        title={t("details")}
      >
        {selectedConversation ? <ThreadContextRail conversation={selectedConversation} asSheet /> : null}
      </AppBottomSheet>
    </div>
  );
};
