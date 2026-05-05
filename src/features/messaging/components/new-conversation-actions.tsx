"use client"; // Client: send/cancel button interactions

// ── Imports ──────────────────────────────────────────
import { Button } from "@/shared/components/ui/button";
import {
  ButtonStyleContext,
  FORCE_3D_BUTTON_STYLE,
} from "@/shared/providers/button-style-provider";

// ── Types ────────────────────────────────────────────

interface NewConversationActionsProps {
  canSend: boolean;
  isSending: boolean;
  onCancel: () => void;
  onSend: () => void;
  cancelLabel: string;
  sendingLabel: string;
  sendLabel: string;
}

// ── Component ────────────────────────────────────────

export const NewConversationActions = ({
  canSend,
  isSending,
  onCancel,
  onSend,
  cancelLabel,
  sendingLabel,
  sendLabel,
}: NewConversationActionsProps) => {
  return (
    <div className="flex items-center justify-end gap-2 pt-1">
      <Button variant="ghost" size="sm" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <ButtonStyleContext.Provider value={FORCE_3D_BUTTON_STYLE}>
        <Button
          variant="primary"
          size="sm"
          onClick={onSend}
          disabled={!canSend}
          loading={isSending}
        >
          {isSending ? sendingLabel : sendLabel}
        </Button>
      </ButtonStyleContext.Provider>
    </div>
  );
};
