"use client";

import { useCallback } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Building2, MapPin, Phone, Tag, User, Wallet } from "lucide-react";

import { CustomerAddressAutocomplete } from "@/features/customers/components/customer-address-autocomplete";
import { CustomerTagPicker } from "@/features/customers/components/customer-tag-picker";
import type { CustomerDetailEditFormValues } from "@/features/customers/lib/customer-detail-edit-schema";
import type { CustomerAddressDetailsResult, CustomerDetail } from "../types";

const AUTOFILL_IGNORE_ATTRS = {
  autoComplete: "off",
  "data-1p-ignore": "true",
  "data-lpignore": "true",
  "data-bwignore": "true",
  "data-form-type": "other",
} as const;

interface CustomerOverviewEditFieldsProps {
  customer: CustomerDetail;
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
}

function inputClass(): string {
  return "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400";
}

export function CustomerOverviewEditFields({
  customer,
  companyId,
  shopId,
  locationLoading,
}: CustomerOverviewEditFieldsProps) {
  const t = useTranslations("customerDetail.edit");
  const tCreate = useTranslations("customers.create");
  const { register, control, setValue, formState } = useFormContext<CustomerDetailEditFormValues>();
  const isFleet = useWatch({ control, name: "isFleetCustomer" });
  const preferredLanguage = useWatch({ control, name: "preferredLanguage" });
  const selectedTags = useWatch({ control, name: "tags" }) ?? [];

  const charge = customer.chargeAccountDetails;
  const chargeLimitLabel =
    charge?.unlimited === true
      ? t("chargeUnlimited")
      : charge != null
        ? `${charge.usedLimit ?? 0} / ${charge.allowedLimit ?? 0}`
        : "—";

  const applyMailingAddress = useCallback(
    (address: CustomerAddressDetailsResult) => {
      setValue("address.addLine1", address.addLine1, { shouldDirty: true });
      setValue("address.city", address.city, { shouldDirty: true });
      setValue("address.state", address.state, { shouldDirty: true });
      setValue("address.stateCode", address.stateCode, { shouldDirty: true });
      setValue("address.zip", address.zip, { shouldDirty: true });
      setValue("address.country", address.country, { shouldDirty: true });
      setValue("address.streetNumber", address.streetNumber ?? "", { shouldDirty: true });
      setValue("address.route", address.route ?? "", { shouldDirty: true });
    },
    [setValue]
  );

  const applyBusinessAddress = useCallback(
    (address: CustomerAddressDetailsResult) => {
      setValue("businessAddress.addLine1", address.addLine1, { shouldDirty: true });
      setValue("businessAddress.city", address.city, { shouldDirty: true });
      setValue("businessAddress.state", address.state, { shouldDirty: true });
      setValue("businessAddress.stateCode", address.stateCode, { shouldDirty: true });
      setValue("businessAddress.zip", address.zip, { shouldDirty: true });
      setValue("businessAddress.country", address.country, { shouldDirty: true });
      setValue("businessAddress.streetNumber", address.streetNumber ?? "", { shouldDirty: true });
      setValue("businessAddress.route", address.route ?? "", { shouldDirty: true });
    },
    [setValue]
  );

  const showErrors = formState.submitCount > 0;

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <User className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionProfile")}
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="edit-customer-first-name" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {tCreate("firstNameLabel")}
            </label>
            <input
              id="edit-customer-first-name"
              {...register("firstName")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
            {showErrors && formState.errors.firstName ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{tCreate("firstNameRequired")}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="edit-customer-last-name" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {tCreate("lastNameLabel")}
            </label>
            <input
              id="edit-customer-last-name"
              {...register("lastName")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
            {showErrors && formState.errors.lastName ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{tCreate("lastNameRequired")}</p>
            ) : null}
          </div>
          <div className="md:col-span-2">
            <label htmlFor="edit-customer-company" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {t("companyLabel")}
            </label>
            <input
              id="edit-customer-company"
              {...register("companyName")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
          <div>
            <label htmlFor="edit-customer-email" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {tCreate("emailLabel")}
            </label>
            <input
              id="edit-customer-email"
              type="email"
              {...register("email")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
            {formState.errors.email ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{tCreate("emailInvalid")}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="edit-customer-phone" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {tCreate("phoneLabel")}
            </label>
            <input
              id="edit-customer-phone"
              type="tel"
              {...register("phone")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
            {formState.errors.phone ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{tCreate("phoneInvalid")}</p>
            ) : null}
          </div>
          <div className="md:col-span-2">
            <label htmlFor="edit-customer-phone-label" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {tCreate("phoneLabelLabel")}
            </label>
            <input
              id="edit-customer-phone-label"
              {...register("phoneLabel")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="edit-customer-notes" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {tCreate("notesLabel")}
            </label>
            <textarea
              id="edit-customer-notes"
              {...register("notes")}
              rows={3}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">{t("languageLabel")}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setValue("preferredLanguage", "EN", { shouldDirty: true })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  preferredLanguage === "EN"
                    ? "bg-teal-700 text-white dark:bg-teal-600"
                    : "border border-gray-200 text-gray-800 dark:border-gray-600 dark:text-gray-200"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setValue("preferredLanguage", "FR", { shouldDirty: true })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  preferredLanguage === "FR"
                    ? "bg-teal-700 text-white dark:bg-teal-600"
                    : "border border-gray-200 text-gray-800 dark:border-gray-600 dark:text-gray-200"
                }`}
              >
                FR
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionAddress")}
        </h3>
        <div className="mb-4">
          <CustomerAddressAutocomplete
            companyId={companyId}
            shopId={shopId}
            locationLoading={locationLoading}
            onAddressSelected={applyMailingAddress}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-line1">
              {tCreate("address1Label")}
            </label>
            <input id="edit-addr-line1" {...register("address.addLine1")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-line2">
              {tCreate("address2Label")}
            </label>
            <input id="edit-addr-line2" {...register("address.addLine2")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-city">
              {tCreate("cityLabel")}
            </label>
            <input id="edit-addr-city" {...register("address.city")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-state">
              {tCreate("stateLabel")}
            </label>
            <input id="edit-addr-state" {...register("address.state")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-state-code">
              {t("stateCodeLabel")}
            </label>
            <input id="edit-addr-state-code" {...register("address.stateCode")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-zip">
              {tCreate("zipLabel")}
            </label>
            <input id="edit-addr-zip" {...register("address.zip")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-addr-country">
              {tCreate("countryLabel")}
            </label>
            <input id="edit-addr-country" {...register("address.country")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Building2 className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionBusinessAddress")}
        </h3>
        <div className="mb-4">
          <CustomerAddressAutocomplete
            companyId={companyId}
            shopId={shopId}
            locationLoading={locationLoading}
            onAddressSelected={applyBusinessAddress}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-line1">
              {tCreate("address1Label")}
            </label>
            <input
              id="edit-biz-line1"
              {...register("businessAddress.addLine1")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-line2">
              {tCreate("address2Label")}
            </label>
            <input
              id="edit-biz-line2"
              {...register("businessAddress.addLine2")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-city">
              {tCreate("cityLabel")}
            </label>
            <input id="edit-biz-city" {...register("businessAddress.city")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-state">
              {tCreate("stateLabel")}
            </label>
            <input id="edit-biz-state" {...register("businessAddress.state")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-state-code">
              {t("stateCodeLabel")}
            </label>
            <input
              id="edit-biz-state-code"
              {...register("businessAddress.stateCode")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-zip">
              {tCreate("zipLabel")}
            </label>
            <input id="edit-biz-zip" {...register("businessAddress.zip")} {...AUTOFILL_IGNORE_ATTRS} className={inputClass()} />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-biz-country">
              {tCreate("countryLabel")}
            </label>
            <input
              id="edit-biz-country"
              {...register("businessAddress.country")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={inputClass()}
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Phone className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionContacts")}
        </h3>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              {...register("contactOnEmail")}
              className="rounded border-gray-300 text-teal-700 focus:ring-teal-600 dark:border-gray-600"
            />
            {t("contactOnEmail")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              {...register("contactOnPhone")}
              className="rounded border-gray-300 text-teal-700 focus:ring-teal-600 dark:border-gray-600"
            />
            {t("contactOnPhone")}
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Tag className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionTags")}
        </h3>
        <CustomerTagPicker
          companyId={companyId}
          shopId={shopId}
          locationLoading={locationLoading}
          selectedTags={selectedTags}
          onChange={(next) => setValue("tags", next, { shouldDirty: true })}
        />
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Wallet className="h-4 w-4 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          {t("sectionAccount")}
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              {...register("isActive")}
              className="rounded border-gray-300 text-teal-700 focus:ring-teal-600 dark:border-gray-600"
            />
            {t("isActiveLabel")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              {...register("taxExempt")}
              className="rounded border-gray-300 text-teal-700 focus:ring-teal-600 dark:border-gray-600"
            />
            {t("taxExemptLabel")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              {...register("isFleetCustomer")}
              className="rounded border-gray-300 text-teal-700 focus:ring-teal-600 dark:border-gray-600"
            />
            {t("fleetCustomerLabel")}
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              {...register("chargeAccountEnable")}
              className="rounded border-gray-300 text-teal-700 focus:ring-teal-600 dark:border-gray-600"
            />
            {t("chargeAccountLabel")}
          </label>
        </div>
        {isFleet ? (
          <div className="mt-3">
            <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-fleet-number">
              {t("fleetNumberLabel")}
            </label>
            <input
              id="edit-fleet-number"
              {...register("fleetNumber")}
              {...AUTOFILL_IGNORE_ATTRS}
              className={`${inputClass()} font-mono text-xs`}
            />
          </div>
        ) : null}
        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300" htmlFor="edit-credit">
            {t("creditLabel")}
          </label>
          <input
            id="edit-credit"
            {...register("creditAmount")}
            {...AUTOFILL_IGNORE_ATTRS}
            className={`${inputClass()} font-mono text-xs`}
          />
          {formState.errors.creditAmount ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("creditInvalid")}</p>
          ) : null}
        </div>
        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="font-medium text-gray-700 dark:text-gray-300">{t("chargeLimitsReadOnly")}</span>{" "}
          <span className="font-mono">{chargeLimitLabel}</span>
        </p>
      </section>
    </div>
  );
}
