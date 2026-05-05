"use client";

import { useTranslations } from "next-intl";
import { format, parseISO } from "date-fns";
import { Building2, MapPin, Phone, Tag, User, Wallet } from "lucide-react";

import type { CustomerContactRecord, CustomerDetail } from "../types";
import { EntityInfoSection } from "@/shared/components/layout/entity-info-section";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import { CustomerTagBadge } from "./customer-tag-badge";
import { CustomerMfcPanel } from "./customer-mfc-panel";

function formatDateSafe(iso: string | undefined | null): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "MMM d, yyyy");
  } catch {
    return "—";
  }
}

interface CustomerOverviewDisplayProps {
  customer: CustomerDetail;
  contacts: CustomerContactRecord | null;
  companyId: string | null;
  shopId: string | null;
}

export function CustomerOverviewDisplay({ customer, contacts, companyId, shopId }: CustomerOverviewDisplayProps) {
  const t = useTranslations("customerDetail");

  const fullName =
    customer.fullName ||
    [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
    customer.fullNameQBO?.trim() ||
    "—";

  const tagSource = [...(customer.tags ?? []), ...(customer.customerTags ?? [])];
  const seenTags = new Set<string>();
  const tagItems = tagSource.filter((tag) => {
    if (typeof tag.name !== "string" || !tag.name.trim()) return false;
    const id = typeof tag._id === "string" ? tag._id : tag.name;
    if (seenTags.has(id)) return false;
    seenTags.add(id);
    return true;
  });

  const profileFields = [
    { label: t("fieldFullName"), value: fullName },
    {
      label: t("fieldCompany"),
      value: customer.companyName?.trim() || "—",
    },
    {
      label: t("fieldExternalId"),
      value: customer.externalId || "—",
      mono: true,
    },
    {
      label: t("fieldLanguage"),
      value: customer.preferredLanguage || "—",
    },
    {
      label: t("fieldCreated"),
      value: formatDateSafe(customer.createdAt),
    },
    {
      label: t("fieldLocation"),
      value: customer.preferredLocation?.name || "—",
    },
    ...(customer.notes?.trim()
      ? [{ label: t("fieldNotes"), value: customer.notes.trim() }]
      : []),
  ];

  const addr = customer.address;
  const addressFields =
    addr && (addr.addLine1 || addr.city)
      ? [
          {
            label: t("fieldStreet"),
            value: addr.addLine1 || "—",
          },
          {
            label: t("fieldCity"),
            value: addr.city || "—",
          },
          {
            label: t("fieldProvince"),
            value: addr.state || addr.stateCode || "—",
          },
          {
            label: t("fieldPostal"),
            value: addr.zip || "—",
            mono: true,
          },
          {
            label: t("fieldCountry"),
            value: addr.country || "—",
          },
        ]
      : [];

  const biz = customer.businessAddress;
  const businessFields =
    biz && (biz.addLine1 || biz.city)
      ? [
          { label: t("fieldStreet"), value: biz.addLine1 || "—" },
          { label: t("fieldCity"), value: biz.city || "—" },
          {
            label: t("fieldProvince"),
            value: biz.state || "—",
          },
          { label: t("fieldPostal"), value: biz.zip || "—", mono: true },
          { label: t("fieldCountry"), value: biz.country || "—" },
        ]
      : [];

  const charge = customer.chargeAccountDetails;
  const chargeLimitLabel =
    charge?.unlimited === true
      ? t("unlimited")
      : charge != null
        ? `${charge.usedLimit ?? 0} / ${charge.allowedLimit ?? 0}`
        : "—";

  const accountFields = [
    {
      label: t("fieldActiveStatus"),
      value: customer.isActive ? t("active") : t("inactive"),
    },
    {
      label: t("fieldTaxExempt"),
      value: customer.taxExempt ? t("yes") : t("no"),
    },
    {
      label: t("fieldFleet"),
      value: customer.isFleetCustomer ? t("yes") : t("no"),
    },
    {
      label: t("fieldFleetNumber"),
      value: customer.fleetNumber?.trim() || "—",
      mono: true,
    },
    {
      label: t("fieldChargeAccount"),
      value: customer.chargeAccountEnable ? t("yes") : t("no"),
    },
    {
      label: t("fieldChargeLimits"),
      value: chargeLimitLabel,
      mono: true,
    },
    {
      label: t("fieldCredit"),
      value: customer.creditAmount != null ? String(customer.creditAmount) : "—",
      mono: true,
    },
  ];

  return (
    <div className="space-y-4">
      <EntityInfoSection title={t("sectionProfile")} icon={User} fields={profileFields} />
      <EntityInfoSection title={t("sectionAddress")} icon={MapPin} fields={addressFields} />
      {businessFields.length > 0 ? (
        <EntityInfoSection
          title={t("sectionBusinessAddress")}
          icon={Building2}
          fields={businessFields}
        />
      ) : null}

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Phone className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionContacts")}
        </h3>
        <div className="mb-4 grid gap-2 sm:grid-cols-2">
          <p className="text-xs text-gray-600 dark:text-gray-300">
            <span className="font-medium text-gray-700 dark:text-gray-400">{t("fieldPhoneOk")}: </span>
            {customer.contactOnPhone ? t("badgeTrue") : t("badgeFalse")}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-300">
            <span className="font-medium text-gray-700 dark:text-gray-400">{t("fieldEmailOk")}: </span>
            {customer.contactOnEmail ? t("badgeTrue") : t("badgeFalse")}
          </p>
        </div>
        {contacts?.contactInfo && contacts.contactInfo.length > 0 ? (
          <ScrollableTable>
            <table className="w-full min-w-[480px] border-collapse text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-gray-100 bg-slate-50 text-left text-xs dark:border-gray-800 dark:bg-gray-800/80">
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("fieldType")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("fieldValue")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("fieldPrimary")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("fieldMarketing")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("fieldOperational")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {contacts.contactInfo.map((row, idx) => (
                  <tr
                    key={row._id || `${row.contactType}-${idx}`}
                    className="border-b border-gray-50 dark:border-gray-800/80"
                  >
                    <td className="px-3 py-2 capitalize text-gray-800 dark:text-gray-200">
                      {row.contactType || "—"}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-gray-900 dark:text-gray-100">
                      {row.value || row.phoneLabel || "—"}
                    </td>
                    <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                      {row.isPrimary ? t("yes") : t("no")}
                    </td>
                    <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                      {row.isMarketingNotifEnabled ? t("badgeTrue") : t("badgeFalse")}
                    </td>
                    <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                      {row.isOperationalNotifEnabled ? t("badgeTrue") : t("badgeFalse")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollableTable>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("none")}</p>
        )}
      </section>

      {tagItems.length > 0 ? (
        <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
            <Tag className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
            {t("sectionTags")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {tagItems.map((tag, idx) => (
              <CustomerTagBadge
                key={(typeof tag._id === "string" && tag._id) || `${tag.name ?? "tag"}-${idx}`}
                tag={tag}
              />
            ))}
          </div>
        </section>
      ) : null}

      <EntityInfoSection title={t("sectionAccount")} icon={Wallet} fields={accountFields} />

      {customer.isFleetCustomer ? (
        <CustomerMfcPanel customer={customer} companyId={companyId} shopId={shopId} />
      ) : null}
    </div>
  );
}
