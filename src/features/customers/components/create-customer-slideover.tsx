"use client"; // Client: portal, form, query + mutation orchestration

import type { MouseEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import {
  useCreateCustomerMutation,
  useCustomerNameUnique,
} from "@/features/customers/hooks/use-create-customer";
import { CreateCustomerFields } from "@/features/customers/components/create-customer-fields";
import { getCreateCustomerDefaultValues } from "@/features/customers/lib/create-customer-defaults";
import {
  createCustomerFormSchema,
  type CreateCustomerFormValues,
} from "@/features/customers/lib/create-customer-schema";
import { mapCustomerCreatePayload } from "@/features/customers/lib/map-customer-create-payload";
import type { CreateCustomerResponse } from "../types";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((element) => {
    if (element.hasAttribute("disabled")) return false;
    if (element.getAttribute("aria-hidden") === "true") return false;
    return true;
  });
}

interface CreateCustomerSlideoverProps {
  onClose: () => void;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  onCreated?: (customer: CreateCustomerResponse) => void;
  prefill?: Partial<CreateCustomerFormValues>;
}

export function CreateCustomerSlideover({
  onClose,
  companyId,
  shopId,
  locationLoading,
  onCreated,
  prefill,
}: CreateCustomerSlideoverProps) {
  const t = useTranslations("customers.create");
  const tCustomers = useTranslations("customers");
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusedElementRef = useRef<HTMLElement | null>(null);
  const [nameCheckArmed, setNameCheckArmed] = useState(false);

  const defaultValues = useMemo(
    () => {
      const base = getCreateCustomerDefaultValues();
      return {
        ...base,
        ...prefill,
        address: {
          ...base.address,
          ...(prefill?.address ?? {}),
        },
      };
    },
    [prefill]
  );

  const form = useForm<CreateCustomerFormValues>({
    resolver: zodResolver(createCustomerFormSchema),
    defaultValues,
  });

  const firstName = useWatch({ control: form.control, name: "firstName" });
  const lastName = useWatch({ control: form.control, name: "lastName" });
  const email = useWatch({ control: form.control, name: "email" });
  const phone = useWatch({ control: form.control, name: "phone" });
  const preferredLanguage = useWatch({ control: form.control, name: "preferredLanguage" });
  const contactOnEmail = useWatch({ control: form.control, name: "contactOnEmail" });
  const contactOnPhone = useWatch({ control: form.control, name: "contactOnPhone" });
  const address = useWatch({ control: form.control, name: "address" });
  const customerType = useWatch({ control: form.control, name: "customerType" });
  const fleetNumber = useWatch({ control: form.control, name: "fleetNumber" });
  const isFleet = customerType === "fleet";

  const fullName = useMemo(() => [firstName?.trim(), lastName?.trim()].filter(Boolean).join(" "), [firstName, lastName]);
  const debouncedName = useDebouncedValue(fullName, 320);

  const nameUniqueQuery = useCustomerNameUnique(
    debouncedName,
    companyId,
    shopId,
    nameCheckArmed && !locationLoading
  );
  const createMutation = useCreateCustomerMutation(companyId, shopId);

  useEffect(() => {
    const activeElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    previousFocusedElementRef.current = activeElement;

    const firstField = panelRef.current?.querySelector<HTMLInputElement>("#customer-first-name");
    firstField?.focus();

    return () => {
      if (previousFocusedElementRef.current?.isConnected) {
        previousFocusedElementRef.current.focus();
      }
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = getFocusableElements(panel);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      const activeElement =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (!activeElement || !panel.contains(activeElement)) {
        first.focus();
        event.preventDefault();
        return;
      }

      if (event.shiftKey && activeElement === first) {
        last.focus();
        event.preventDefault();
        return;
      }

      if (!event.shiftKey && activeElement === last) {
        first.focus();
        event.preventDefault();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleOverlayPointer = useCallback(
    (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    },
    [onClose]
  );

  const isNameUnique = nameUniqueQuery.data?.isUnique ?? null;
  const duplicateSuggestions = nameUniqueQuery.data?.suggestions ?? [];

  const onSubmit = form.handleSubmit((values) => {
    const payload = mapCustomerCreatePayload(values);

    createMutation.mutate(payload, {
      onSuccess: (customer) => {
        toast.success(t("saveSuccess"));
        onCreated?.(customer);
        onClose();
        if (!onCreated) {
          router.push(`/customers/${customer._id}`);
        }
      },
      onError: () => {
        toast.error(t("saveError"));
      },
    });
  });

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4 md:p-6"
      role="presentation"
      onMouseDown={handleOverlayPointer}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-customer-title"
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-8 py-6 dark:border-gray-700">
          <div>
            <h2 id="create-customer-title" className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              {t("title")}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">{t("subtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label={t("closeAria")}
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <FormProvider {...form}>
          <form
            onSubmit={onSubmit}
            autoComplete="off"
            data-1p-ignore="true"
            data-lpignore="true"
            data-bwignore="true"
            data-form-type="other"
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
              <CreateCustomerFields
                companyId={companyId}
                shopId={shopId}
                locationLoading={locationLoading}
                isNameUnique={isNameUnique}
                duplicateSuggestions={duplicateSuggestions}
                isCheckingName={nameUniqueQuery.isFetching}
                onNameBlur={() => setNameCheckArmed(true)}
              />
              <aside className="hidden border-l border-gray-200 bg-slate-50/80 px-6 py-6 lg:flex lg:flex-col dark:border-gray-700 dark:bg-gray-950/70">
                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-700">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
                    {t("summaryTitle")}
                  </p>
                  <p className="mt-3 text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {(isFleet ? firstName?.trim() : fullName) || t("summaryDraft")}
                  </p>
                  <div className="mt-5 space-y-3 text-sm">
                    {isFleet ? (
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("fleetSummaryNumber")}</p>
                        <p className="mt-1 text-gray-900 dark:text-gray-100">{fleetNumber?.trim() || "—"}</p>
                      </div>
                    ) : null}
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("emailLabel")}</p>
                      <p className="mt-1 text-gray-900 dark:text-gray-100">{email?.trim() || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("phoneLabel")}</p>
                      <p className="mt-1 text-gray-900 dark:text-gray-100">{phone?.trim() || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("addressLabel")}</p>
                      <p className="mt-1 text-gray-900 dark:text-gray-100">{address?.addLine1?.trim() || "—"}</p>
                      <p className="text-gray-500 dark:text-gray-400">
                        {[address?.city, address?.stateCode, address?.zip].filter(Boolean).join(", ") || " "}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ring-1 ring-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:ring-gray-700">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t("preferencesTitle")}</p>
                  <div className="mt-4 space-y-3">
                    <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                      <input
                        type="checkbox"
                        {...form.register("contactOnEmail")}
                        className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                      />
                      {t("contactOnEmail")}
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                      <input
                        type="checkbox"
                        {...form.register("contactOnPhone")}
                        className="rounded border-gray-300 text-teal-700 focus:ring-teal-600"
                      />
                      {t("contactOnPhone")}
                    </label>
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t("languageLabel")}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => form.setValue("preferredLanguage", "EN", { shouldDirty: true })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          preferredLanguage === "EN"
                            ? "bg-teal-700 text-white dark:bg-teal-500"
                            : "border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-200"
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => form.setValue("preferredLanguage", "FR", { shouldDirty: true })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          preferredLanguage === "FR"
                            ? "bg-teal-700 text-white dark:bg-teal-500"
                            : "border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-200"
                        }`}
                      >
                        FR
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {t("preferencesSummary", {
                      email: contactOnEmail ? tCustomers("yes") : tCustomers("no"),
                      phone: contactOnPhone ? tCustomers("yes") : tCustomers("no"),
                      language: preferredLanguage,
                    })}
                  </p>
                </div>
              </aside>
            </div>
            <div className="mt-auto flex shrink-0 items-center justify-end gap-2 border-t border-gray-200 bg-slate-50 px-8 py-4 dark:border-gray-700 dark:bg-gray-950">
              <Button type="button" variant="white" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button type="submit" variant="primary" loading={createMutation.isPending}>
                {t("submit")}
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>,
    document.body
  );
}
