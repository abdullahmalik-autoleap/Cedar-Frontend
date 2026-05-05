"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";

import type { CustomerAddressDetailsResult } from "../types";

import { CustomerAddressAutocomplete } from "@/features/customers/components/customer-address-autocomplete";
import { CustomerTagPicker } from "@/features/customers/components/customer-tag-picker";
import type { CreateCustomerFormValues } from "@/features/customers/lib/create-customer-schema";

const AUTOFILL_IGNORE_ATTRS = {
  autoComplete: "off",
  "data-1p-ignore": "true",
  "data-lpignore": "true",
  "data-bwignore": "true",
  "data-form-type": "other",
} as const;

interface CreateCustomerFieldsProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  isNameUnique: boolean | null;
  duplicateSuggestions: string[];
  isCheckingName: boolean;
  onNameBlur: () => void;
}

export function CreateCustomerFields({
  companyId,
  shopId,
  locationLoading,
  isNameUnique,
  duplicateSuggestions,
  isCheckingName,
  onNameBlur,
}: CreateCustomerFieldsProps) {
  const t = useTranslations("customers.create");
  const { register, control, setValue, formState } = useFormContext<CreateCustomerFormValues>();
  const firstNameRegister = register("firstName");
  const lastNameRegister = register("lastName");
  const selectedTags = useWatch({ control, name: "tags" });
  const customerType = useWatch({ control, name: "customerType" });
  const isFleet = customerType === "fleet";
  const shouldShowRequiredErrors = formState.submitCount > 0;

  const applyAddress = useCallback((address: CustomerAddressDetailsResult) => {
    setValue("address.addLine1", address.addLine1, { shouldDirty: true });
    setValue("address.city", address.city, { shouldDirty: true });
    setValue("address.state", address.state, { shouldDirty: true });
    setValue("address.stateCode", address.stateCode, { shouldDirty: true });
    setValue("address.zip", address.zip, { shouldDirty: true });
    setValue("address.country", address.country, { shouldDirty: true });
    setValue("address.streetNumber", address.streetNumber ?? "", { shouldDirty: true });
    setValue("address.route", address.route ?? "", { shouldDirty: true });
  }, [setValue]);

  return (
    <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto px-8 py-6 md:grid-cols-2">
      <div className="md:col-span-2">
        <p className="mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">{t("customerTypeLabel")}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setValue("customerType", "regular", { shouldDirty: true })}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              !isFleet
                ? "bg-teal-700 text-white dark:bg-teal-500"
                : "border border-gray-300 text-gray-700 hover:border-gray-400 dark:border-gray-600 dark:text-gray-200 dark:hover:border-gray-500"
            }`}
          >
            {t("typeRegular")}
          </button>
          <button
            type="button"
            onClick={() => setValue("customerType", "fleet", { shouldDirty: true })}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              isFleet
                ? "bg-teal-700 text-white dark:bg-teal-500"
                : "border border-gray-300 text-gray-700 hover:border-gray-400 dark:border-gray-600 dark:text-gray-200 dark:hover:border-gray-500"
            }`}
          >
            {t("typeFleet")}
          </button>
        </div>
      </div>

      <div className={isFleet ? "md:col-span-2" : undefined}>
        <label htmlFor="customer-first-name" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {isFleet ? t("companyNameLabel") : t("firstNameLabel")}
        </label>
        <input
          id="customer-first-name"
          {...firstNameRegister}
          onBlur={(event) => {
            firstNameRegister.onBlur(event);
            onNameBlur();
          }}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
        {shouldShowRequiredErrors && formState.errors.firstName ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {isFleet ? t("companyNameRequired") : t("firstNameRequired")}
          </p>
        ) : null}
      </div>

      {!isFleet ? (
        <div>
          <label htmlFor="customer-last-name" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("lastNameLabel")}
          </label>
          <input
            id="customer-last-name"
            {...lastNameRegister}
            onBlur={(event) => {
              lastNameRegister.onBlur(event);
              onNameBlur();
            }}
            {...AUTOFILL_IGNORE_ATTRS}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
          {shouldShowRequiredErrors && formState.errors.lastName ? (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("lastNameRequired")}</p>
          ) : null}
        </div>
      ) : (
        <div>
          <label htmlFor="customer-fleet-number" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
            {t("fleetNumberLabel")}
          </label>
          <input
            id="customer-fleet-number"
            {...register("fleetNumber")}
            {...AUTOFILL_IGNORE_ATTRS}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
          />
        </div>
      )}

      <div className="md:col-span-2">
        {isCheckingName ? <p className="text-xs text-gray-500 dark:text-gray-400">{t("nameChecking")}</p> : null}
        {isNameUnique === false ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
            <p>{t("nameNotUnique")}</p>
            {duplicateSuggestions.length > 0 ? (
              <p className="mt-1">
                {t("nameSuggestions", {
                  names: duplicateSuggestions.join(", "),
                })}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="customer-email" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("emailLabel")}
        </label>
        <input
          id="customer-email"
          type="email"
          {...register("email")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
        {formState.errors.email ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("emailInvalid")}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="customer-phone" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("phoneLabel")}
        </label>
        <input
          id="customer-phone"
          type="tel"
          {...register("phone")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
        {formState.errors.phone ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{t("phoneInvalid")}</p>
        ) : null}
      </div>

      <div className="md:col-span-2">
        <label htmlFor="customer-phone-label" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("phoneLabelLabel")}
        </label>
        <input
          id="customer-phone-label"
          {...register("phoneLabel")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>

      <div className="md:col-span-2">
        <CustomerAddressAutocomplete
          companyId={companyId}
          shopId={shopId}
          locationLoading={locationLoading}
          onAddressSelected={applyAddress}
        />
      </div>

      <div>
        <label htmlFor="customer-address-line1" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("address1Label")}
        </label>
        <input
          id="customer-address-line1"
          {...register("address.addLine1")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>
      <div>
        <label htmlFor="customer-address-line2" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("address2Label")}
        </label>
        <input
          id="customer-address-line2"
          {...register("address.addLine2")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>
      <div>
        <label htmlFor="customer-city" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("cityLabel")}
        </label>
        <input
          id="customer-city"
          {...register("address.city")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>
      <div>
        <label htmlFor="customer-state" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("stateLabel")}
        </label>
        <input
          id="customer-state"
          {...register("address.state")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>
      <div>
        <label htmlFor="customer-zip" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("zipLabel")}
        </label>
        <input
          id="customer-zip"
          {...register("address.zip")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>
      <div>
        <label htmlFor="customer-country" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("countryLabel")}
        </label>
        <input
          id="customer-country"
          {...register("address.country")}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>

      <div className="md:col-span-2">
        <CustomerTagPicker
          companyId={companyId}
          shopId={shopId}
          locationLoading={locationLoading}
          selectedTags={selectedTags ?? []}
          onChange={(nextTags) => {
            setValue("tags", nextTags, { shouldDirty: true });
          }}
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="customer-notes" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
          {t("notesLabel")}
        </label>
        <textarea
          id="customer-notes"
          {...register("notes")}
          rows={4}
          {...AUTOFILL_IGNORE_ATTRS}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
        />
      </div>
    </div>
  );
}
