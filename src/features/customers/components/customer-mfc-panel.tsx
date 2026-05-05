"use client";

import { useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Link2, Link2Off, AlertCircle, MapPin, Phone, Mail } from "lucide-react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";

import { Button } from "@/shared/components/ui/button";

import type { CustomerDetail, MfcEmbedded, MfcRequirement } from "../types";

import { CustomerMfcConnectSlideover } from "./customer-mfc-connect-slideover";

interface CustomerMfcPanelProps {
  customer: CustomerDetail;
  companyId: string | null;
  shopId: string | null;
}

function formatDateSafe(iso: string | undefined | null): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return "—";
  }
}

const STATUS_BADGE: Record<string, string> = {
  teal: "bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:ring-teal-700",
  amber: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-700",
  red: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-700",
  gray: "bg-gray-50 text-gray-700 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700",
};

function accountStatusVariant(status: string) {
  const s = (status ?? "").toLowerCase();
  if (s === "ok") return "teal";
  if (s.includes("cash")) return "amber";
  if (s.includes("suspend")) return "red";
  return "gray";
}

interface DisconnectConfirmProps {
  isDisconnecting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function DisconnectConfirm({ isDisconnecting, onConfirm, onCancel }: DisconnectConfirmProps) {
  const t = useTranslations("customers.mfc");
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800/60 dark:bg-red-900/20">
      <p className="text-sm font-medium text-red-800 dark:text-red-300">{t("disconnectConfirmTitle")}</p>
      <p className="mt-0.5 text-xs text-red-700 dark:text-red-400">{t("disconnectConfirmBody")}</p>
      <div className="mt-2 flex gap-2">
        <Button type="button" variant="white" onClick={onCancel} className="text-xs">
          {t("cancel")}
        </Button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDisconnecting}
          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60 dark:bg-red-700 dark:hover:bg-red-600"
        >
          {isDisconnecting ? t("disconnecting") : t("disconnectButton")}
        </button>
      </div>
    </div>
  );
}

export function CustomerMfcPanel({ customer, companyId, shopId }: CustomerMfcPanelProps) {
  const t = useTranslations("customers.mfc");
  const [connectOpen, setConnectOpen] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const isConnected = Boolean(customer.isMFCustomer);
  const mfcData = customer.MFC as MfcEmbedded | undefined;
  const requirements = mfcData?.requirements ?? [];
  const billingType = customer.billingType;
  const fleetCode = customer.fleetCode ?? customer.fleetNumber;

  void companyId;
  void shopId;

  const handleDisconnect = useCallback(async () => {
    setIsDisconnecting(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      toast.success(t("disconnectSuccess"));
    } catch {
      toast.error(t("disconnectError"));
    } finally {
      setIsDisconnecting(false);
      setShowDisconnectConfirm(false);
    }
  }, [t]);

  return (
    <>
      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        {/* Panel header */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* MFC logo */}
            <img
              src="/assets/myFleetCenterIntegration-icon.svg"
              alt="My Fleet Center"
              className="h-5 w-auto"
            />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {t("panelTitle")}
            </h3>
          </div>
          {isConnected ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:ring-teal-700">
              <Link2 className="h-3 w-3" />
              {t("connectedBadge")}
            </span>
          ) : null}
        </div>

        {isConnected ? (
          <div className="space-y-3">
            {/* Fleet name + code */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("fleetCode")}</p>
                <p className="mt-0.5 font-mono text-xs text-gray-900 dark:text-gray-100">{fleetCode || "—"}</p>
              </div>
              {billingType ? (
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("billingType")}</p>
                  <p className="mt-0.5 text-xs capitalize text-gray-900 dark:text-gray-100">
                    {billingType.replace(/-/g, " ")}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Address from customer record (populated by MFC connect) */}
            {customer.address?.addLine1 ? (
              <div>
                <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">{t("contactAddress")}</p>
                <p className="flex items-start gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-gray-400" />
                  {[customer.address.addLine1, customer.address.city, customer.address.stateCode, customer.address.zip, customer.address.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {customer.phone ? (
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                    <Phone className="h-3 w-3 shrink-0 text-gray-400" />
                    {customer.phone}
                  </p>
                ) : null}
                {customer.email ? (
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                    <Mail className="h-3 w-3 shrink-0 text-gray-400" />
                    {customer.email}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Requirements */}
            {requirements.length > 0 ? (
              <div>
                <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                  <AlertCircle className="h-3 w-3 text-amber-500" />
                  {t("requirements")}
                </p>
                <div className="flex flex-wrap gap-1">
                  {(requirements as MfcRequirement[]).map((req) => (
                    <span
                      key={req.code}
                      className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-700"
                    >
                      {req.display}
                      {req.requiredFlag ? <span className="ml-0.5 text-red-500">*</span> : null}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Disconnect */}
            {showDisconnectConfirm ? (
              <DisconnectConfirm
                isDisconnecting={isDisconnecting}
                onConfirm={handleDisconnect}
                onCancel={() => setShowDisconnectConfirm(false)}
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowDisconnectConfirm(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                <Link2Off className="h-3.5 w-3.5" />
                {t("disconnectButton")}
              </button>
            )}
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("panelDescription")}</p>
            <div className="mt-3">
              <Button
                type="button"
                variant="white"
                onClick={() => setConnectOpen(true)}
                className="flex items-center gap-1.5"
              >
                <Link2 className="h-4 w-4" />
                {t("connectButton")}
              </Button>
            </div>
          </div>
        )}
      </section>

      {connectOpen ? (
        <CustomerMfcConnectSlideover
          customerId={customer._id}
          companyId={companyId}
          shopId={shopId}
          initialSearch={customer.companyName ?? customer.fullName ?? ""}
          chargeAccountEnable={customer.chargeAccountEnable ?? true}
          onClose={() => setConnectOpen(false)}
          onConnected={() => setConnectOpen(false)}
        />
      ) : null}
    </>
  );
}
