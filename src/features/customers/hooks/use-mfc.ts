"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

import type { MfcConnectPayload, MfcContactEntry, MfcSearchResult } from "../types";

export const mfcKeys = {
  all: ["mfc"] as const,
  search: (query: string, companyId: string | null | undefined, shopId: string | null | undefined) =>
    [...mfcKeys.all, "search", query, companyId ?? "", shopId ?? ""] as const,
};

export function useMfcSearch(
  _query: string,
  _companyId: string | null,
  _shopId: string | null,
  _enabled = true
) {
  const mockResults: MfcSearchResult[] = [
    {
      _id: "mfc-001",
      fleetName: "ABC Transport Inc.",
      fleetCode: "ABC-FL-001",
      accountType: "national",
      requirements: [{ code: "PO", display: "PO Required", requiredFlag: true }],
      addresses: [
        {
          type: "contact",
          address1: "100 Fleet Way",
          city: "Springfield",
          state: "IL",
          zip: "62704",
          country: "US",
          contactMethods: { phone: "5551112222", email: "fleet@abc.com" },
        },
      ],
    },
  ];

  return {
    data: mockResults,
    isFetching: false,
    isError: false,
  };
}

interface ConnectToMfcPayload {
  customerPayload: MfcConnectPayload;
  contacts: MfcContactEntry[];
}

export function useConnectToMfcMutation(
  _customerId: string,
  _companyId: string | null,
  _shopId: string | null
) {
  const [isPending, setIsPending] = useState(false);
  const t = useTranslations("customers.mfc");

  return {
    mutate: (_payload: ConnectToMfcPayload, options?: { onSuccess?: () => void; onError?: (err: Error) => void }) => {
      setIsPending(true);
      setTimeout(() => {
        setIsPending(false);
        toast.success(t("connectSuccess"));
        options?.onSuccess?.();
      }, 800);
    },
    mutateAsync: async (_payload: ConnectToMfcPayload) => {
      setIsPending(true);
      await new Promise((r) => setTimeout(r, 800));
      setIsPending(false);
      toast.success(t("connectSuccess"));
    },
    isPending,
    isError: false,
    error: null,
    reset: () => {},
  };
}

export function buildMfcConnectPayload(
  customerId: string,
  result: MfcSearchResult,
  chargeAccountEnable: boolean
): { customerPayload: MfcConnectPayload; contacts: MfcContactEntry[] } {
  const contactAddr = result.addresses.find((a) => a.type === "contact") ?? result.addresses[0];
  const billingAddr = result.addresses.find((a) => a.type === "billing") ?? result.addresses[0];

  const buildAddress = (addr: typeof contactAddr) => ({
    addLine1: addr?.address1 ?? "",
    addLine2: addr?.address2 ?? "",
    city: addr?.city ?? "",
    state: addr?.state ?? "",
    stateCode: addr?.state ?? "",
    zip: addr?.zip ?? "",
    country: addr?.country ?? "",
    contactMethods: addr?.contactMethods ?? {},
    phone: addr?.contactMethods?.phone ?? "",
    email: addr?.contactMethods?.email ?? "",
  });

  const mfcEmbedded = {
    companyName: "",
    vehicles: [{}],
    shippingDetails: buildAddress(billingAddr),
    authorizerDetails: buildAddress(contactAddr),
    contactDetails: buildAddress(contactAddr),
    fleetSettings: {
      isOrderDiscOverride: false,
      isShopSuppliesOverride: false,
      isTaxCodeOverride: false,
      isLaborRateOverride: false,
      isPricingMatrixOverride: false,
      customTirePricingMatrix: null,
      customLaborRate: null,
      customPartPricingMatrix: null,
      customShopSuppliesType: null,
      customShopSuppliesValue: "0",
      customShopSuppliesCap: "0",
      customOrderDiscountType: null,
      customOrderDiscountValue: "",
      customOrderDiscountCap: "",
      customTaxCode: null,
      feeOverrides: [],
    },
    accountType: result.accountType,
    requirements: result.requirements,
  };

  const contactPhone = contactAddr?.contactMethods?.phone ?? "";
  const contactEmail = contactAddr?.contactMethods?.email ?? "";
  const billingEmail = billingAddr?.contactMethods?.email ?? "";
  const billingPhone = billingAddr?.contactMethods?.phone ?? "";

  const contacts: MfcContactEntry[] = [
    ...(contactEmail
      ? [{ contactType: "email", contactSource: "MFC", isActive: true, isMarketingNotifEnabled: true, isOperationalNotifEnabled: true, isPrimary: false, label: "", type: "contact", value: contactEmail }]
      : []),
    ...(contactPhone
      ? [{ contactType: "mobile", contactSource: "MFC", isActive: true, isMarketingNotifEnabled: true, isOperationalNotifEnabled: true, isPrimary: false, label: "", type: "contact", value: contactPhone.replace(/\D/g, "") }]
      : []),
    ...(billingEmail
      ? [{ contactType: "email", contactSource: "MFC", isActive: true, isMarketingNotifEnabled: true, isOperationalNotifEnabled: true, isPrimary: false, label: "", type: "billing", value: billingEmail }]
      : []),
    ...(billingPhone
      ? [{ contactType: "mobile", contactSource: "MFC", isActive: true, isMarketingNotifEnabled: true, isOperationalNotifEnabled: true, isPrimary: false, label: "", type: "billing", value: billingPhone.replace(/\D/g, "") }]
      : []),
    ...(contactEmail
      ? [{ contactType: "email", isActive: true, isMarketingNotifEnabled: true, isOperationalNotifEnabled: true, isPrimary: true, label: "", value: contactEmail }]
      : []),
    ...(contactPhone
      ? [{ contactType: "mobile", isActive: true, isMarketingNotifEnabled: true, isOperationalNotifEnabled: true, isPrimary: true, label: "", value: contactPhone }]
      : []),
  ];

  const customerPayload: MfcConnectPayload = {
    _id: customerId,
    MFC: mfcEmbedded,
    address: buildAddress(contactAddr),
    businessAddress: buildAddress(billingAddr),
    fleetNumber: result.fleetCode,
    fleetCode: result.fleetCode,
    fullNameQBO: result.fleetName,
    fullName: result.fleetName,
    firstName: result.fleetName,
    isFleetCustomer: true,
    isActive: true,
    customerType: {
      label: "Fleet",
      name: "Fleet",
      value: "fleet",
      icon: "far fa-cars",
      placeholder: "Fleet",
    },
    emails: contacts.filter((c) => c.contactType === "email" && c.isPrimary),
    phones: contacts.filter((c) => c.contactType === "mobile" && c.isPrimary),
    isMFCustomer: true,
    billingType: "my-fleet-center",
    isOrderDiscOverride: false,
    isShopSuppliesOverride: false,
    isLaborRateOverride: false,
    isPricingMatrixOverride: false,
    isTaxCodeOverride: false,
    feeOverrides: [],
    customTaxCode: null,
    customLaborRate: null,
    customPartPricingMatrix: null,
    customTirePricingMatrix: null,
    customOrderDiscount: null,
    customShopSupplies: { value: "0", type: "percentage", cap: "0" },
    chargeAccountEnable,
  };

  return { customerPayload, contacts };
}
