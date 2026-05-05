"use client"; // Client: dialog state, mutation, form controls

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Typography } from "@/shared/components/ui/typography";

import type { WorkboardOrderCard } from "../types";

import { useAssignTech } from "../hooks/use-assign-tech";
import type { TeamRosterEntry } from "../types";

import { AssignTechServiceList } from "./assign-tech-service-list";

// ── Types ────────────────────────────────────────────

interface AssignTechDialogProps {
  tech: TeamRosterEntry;
  order: WorkboardOrderCard;
  open: boolean;
  onClose: () => void;
}

function isServiceUnauthorized(service: { authorized?: boolean }): boolean {
  return service.authorized !== true;
}

// ── Component ────────────────────────────────────────

export const AssignTechDialog = ({ tech, order, open, onClose }: AssignTechDialogProps) => {
  const t = useTranslations("commandCenter.team");
  const assignMutation = useAssignTech();
  const services = useMemo(() => {
    const seen = new Set<string>();
    return (order.services ?? []).filter((s) => {
      if (seen.has(s._id)) return false;
      seen.add(s._id);
      return true;
    });
  }, [order.services]);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set((order.services ?? []).map((s) => s._id))
  );
  const [authorizeIds, setAuthorizeIds] = useState<Set<string>>(
    () => new Set((order.services ?? []).filter((s) => isServiceUnauthorized(s)).map((s) => s._id))
  );

  const selectedList = useMemo(
    () => services.filter((s) => selectedIds.has(s._id)),
    [services, selectedIds]
  );

  const willAuthorizeCount = useMemo(
    () => selectedList.filter((s) => authorizeIds.has(s._id) && isServiceUnauthorized(s)).length,
    [authorizeIds, selectedList]
  );

  const toggleSelected = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAuthorize = useCallback((id: string) => {
    setAuthorizeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(services.map((s) => s._id)));
  }, [services]);

  const handleSubmit = useCallback(() => {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    const authorizeServiceIds = ids.filter((id) => authorizeIds.has(id));
    assignMutation.mutate(
      {
        orderId: order.orderId,
        tech,
        serviceIds: ids,
        authorizeServiceIds,
      },
      {
        onSuccess: () => {
          toast.success(t("assignSuccess", { name: tech.fullName }));
          onClose();
        },
      }
    );
  }, [assignMutation, authorizeIds, onClose, order.orderId, selectedIds, t, tech]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const vehicleLabel = order.vehicle?.name ?? "";

  return createPortal(
    <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        aria-label={t("assignTechCancel")}
        onClick={onClose}
      />
      <div
        className="relative flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:border dark:border-[#243044] dark:bg-[#111827]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-tech-title"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-4 dark:border-[#243044]">
          <div className="min-w-0">
            <Typography id="assign-tech-title" variant="h4" color="default" className="text-slate-900 dark:text-slate-100">
              {t("assignTechTitle", { tech: tech.fullName, vehicle: vehicleLabel })}
            </Typography>
            <Typography variant="caption" color="muted" className="mt-1">
              {t("assignTechServices")}
            </Typography>
          </div>
          <button
            type="button"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-teal-200 dark:text-slate-400 dark:hover:bg-[#1A2234]"
            onClick={onClose}
            aria-label={t("assignTechCancel")}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <AssignTechServiceList
            services={services}
            selectedIds={selectedIds}
            authorizeIds={authorizeIds}
            onToggleSelected={toggleSelected}
            onToggleAuthorize={toggleAuthorize}
            willAuthorizeCount={willAuthorizeCount}
          />
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 p-4 dark:border-[#243044]">
          <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={selectAll}>
            {t("assignSelectAll")}
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="sm" className="rounded-full" onClick={onClose}>
              {t("assignTechCancel")}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="rounded-full"
              disabled={selectedIds.size === 0 || assignMutation.isPending || services.length === 0}
              loading={assignMutation.isPending}
              onClick={handleSubmit}
            >
              {t("assignTechConfirm")}
            </Button>
          </div>
        </footer>
      </div>
    </div>,
    document.body
  );
};
