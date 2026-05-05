"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CustomerOverviewEditFields } from "@/features/customers/components/customer-overview-edit-fields";
import { useUpdateCustomerMutation } from "@/features/customers/hooks/use-update-customer";
import { getCustomerDetailEditDefaults } from "@/features/customers/lib/customer-detail-edit-defaults";
import {
  customerDetailEditFormSchema,
  type CustomerDetailEditFormValues,
} from "@/features/customers/lib/customer-detail-edit-schema";
import {
  buildContactsPayload,
  buildCustomerUpdatePayload,
} from "@/features/customers/lib/map-customer-detail-update-payload";
import type { CustomerContactRecord, CustomerDetail } from "../types";
import { Button } from "@/shared/components/ui/button";

interface CustomerOverviewEditFormProps {
  customer: CustomerDetail;
  contacts: CustomerContactRecord | null;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  onCancel: () => void;
  onSaved: () => void;
}

export function CustomerOverviewEditForm({
  customer,
  contacts,
  companyId,
  shopId,
  locationLoading,
  onCancel,
  onSaved,
}: CustomerOverviewEditFormProps) {
  const t = useTranslations("customerDetail.edit");
  const defaults = useMemo(
    () => getCustomerDetailEditDefaults(customer, contacts),
    [customer, contacts]
  );

  const form = useForm<CustomerDetailEditFormValues>({
    resolver: zodResolver(customerDetailEditFormSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    form.reset(defaults);
  }, [defaults, form]);

  const mutation = useUpdateCustomerMutation(customer._id, companyId, shopId);

  const onSubmit = form.handleSubmit(
    (values) => {
      const contactsPayload = buildContactsPayload(contacts, values);
      const customerPayload = buildCustomerUpdatePayload(customer, values);
      mutation.mutate(
        { contacts: contactsPayload, customer: customerPayload },
        {
          onSuccess: () => {
            toast.success(t("saveSuccess"));
            onSaved();
          },
          onError: () => {
            toast.error(t("saveError"));
          },
        }
      );
    }
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <CustomerOverviewEditFields
          customer={customer}
          companyId={companyId}
          shopId={shopId}
          locationLoading={locationLoading}
        />
        <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
          <Button type="button" variant="secondary" disabled={mutation.isPending} onClick={onCancel}>
            {t("cancel")}
          </Button>
          <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending}>
            {mutation.isPending ? t("saving") : t("save")}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
