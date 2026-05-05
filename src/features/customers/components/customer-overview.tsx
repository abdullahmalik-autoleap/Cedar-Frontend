"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import type { CustomerContactRecord, CustomerDetail } from "../types";
import { Button } from "@/shared/components/ui/button";

import { CustomerOverviewDisplay } from "./customer-overview-display";
import { CustomerOverviewEditForm } from "./customer-overview-edit-form";

interface CustomerOverviewProps {
  customer: CustomerDetail;
  contacts: CustomerContactRecord | null;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

export function CustomerOverview({
  customer,
  contacts,
  companyId,
  shopId,
  locationLoading,
}: CustomerOverviewProps) {
  const t = useTranslations("customerDetail.edit");
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        {isEditing ? null : (
          <Button type="button" variant="secondary" size="md" onClick={() => setIsEditing(true)}>
            {t("editButton")}
          </Button>
        )}
      </div>
      {isEditing ? (
        <CustomerOverviewEditForm
          customer={customer}
          contacts={contacts}
          companyId={companyId}
          shopId={shopId}
          locationLoading={locationLoading}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
        />
      ) : (
        <CustomerOverviewDisplay customer={customer} contacts={contacts} companyId={companyId} shopId={shopId} />
      )}
    </div>
  );
}
