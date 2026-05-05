"use client"; // Client: grounded Q&A for Motor repair guide (server calls Anthropic)

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";

import type { RepairGuideOpenContext } from "../types";

// ── Types ────────────────────────────────────────────

interface GroundingChunk {
  kind: "procedure" | "wiring" | "bulletin" | "spec";
  title: string;
  text: string;
}

interface RepairGuideAssistantProps {
  context: RepairGuideOpenContext;
  grounding: GroundingChunk[];
  searchQuery: string;
}

interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
  citations?: string[];
}

// ── Component ────────────────────────────────────────

export function RepairGuideAssistant({
  context,
  grounding,
  searchQuery,
}: RepairGuideAssistantProps) {
  const t = useTranslations("repairGuide");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend() {
    const q = input.trim();
    if (!q || pending) return;
    setInput("");
    setError(null);
    const nextUser: AssistantMessage = { role: "user", content: q };
    setMessages((m) => [...m, nextUser]);
    setPending(true);
    try {
      const res = await fetch("/api/technician/repair-guide/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          context: {
            vehicleDisplayName: context.vehicleDisplayName,
            serviceTitle: context.serviceTitle,
            motorCatalogVehicleId: context.motorCatalogVehicleId,
            shopVehicleId: context.shopVehicleId,
            isMotorConnected: context.isMotorConnected,
            searchQuery,
          },
          grounding,
        }),
      });
      const raw: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err =
          raw && typeof raw === "object" && "error" in raw
            ? String((raw as { error: unknown }).error)
            : res.statusText;
        throw new Error(err);
      }
      const data = raw as { answer: string; citations?: string[] };
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.answer,
          citations: data.citations,
        },
      ]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t("assistantError");
      setError(msg);
      setMessages((m) => [
        ...m,
        { role: "assistant", content: t("assistantFailed") },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <p className="text-xs text-slate-500">{t("assistantHint")}</p>
      {grounding.length === 0 ? (
        <p className="rounded border border-amber-600 bg-amber-50 p-2 text-xs text-amber-700">
          {t("assistantNoSources")}
        </p>
      ) : null}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
        {messages.length === 0 ? (
          <p className="text-xs text-slate-400">{t("assistantEmpty")}</p>
        ) : (
          messages.map((msg, i) => (
            <div
              key={`${msg.role}-${i}`}
              className={`rounded-lg px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "ml-6 bg-teal-700 text-white"
                  : "mr-6 border border-slate-200 bg-white text-slate-900"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.citations && msg.citations.length > 0 ? (
                <ul className="mt-2 list-inside list-disc text-[10px] opacity-80">
                  {msg.citations.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))
        )}
      </div>
      {error ? (
        <p className="text-xs text-red-700">{error}</p>
      ) : null}
      <div className="flex shrink-0 gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void handleSend();
            }
          }}
          className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-3 py-2 text-sm"
          placeholder={t("assistantPlaceholder")}
          aria-label={t("assistantInputAria")}
        />
        <button
          type="button"
          onClick={() => void handleSend()}
          disabled={pending || !input.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white disabled:opacity-50"
          aria-label={t("assistantSendAria")}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
