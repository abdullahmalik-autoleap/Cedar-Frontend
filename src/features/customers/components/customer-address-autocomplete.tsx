"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import type { CustomerAddressDetailsResult } from "../types";

import { useAddressDetails, useAddressSearch } from "@/features/customers/hooks/use-create-customer";

interface CustomerAddressAutocompleteProps {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  onAddressSelected: (address: CustomerAddressDetailsResult) => void;
}

const AUTOFILL_IGNORE_ATTRS = {
  autoComplete: "off",
  "data-1p-ignore": "true",
  "data-lpignore": "true",
  "data-bwignore": "true",
  "data-form-type": "other",
} as const;

export function CustomerAddressAutocomplete({
  companyId,
  shopId,
  locationLoading,
  onAddressSelected,
}: CustomerAddressAutocompleteProps) {
  const t = useTranslations("customers.create");
  const [searchValue, setSearchValue] = useState("");
  const [selectedPlaceId, setSelectedPlaceId] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchValue, 300);
  const canSearch = !locationLoading && shopId != null;

  const searchQuery = useAddressSearch(debouncedSearch, companyId, shopId, canSearch);
  const detailsQuery = useAddressDetails(selectedPlaceId, companyId, shopId, canSearch);

  const addressOptions = useMemo(() => {
    const raw = searchQuery.data ?? [];
    const seen = new Set<string>();
    return raw.filter((option) => {
      const key = option.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [searchQuery.data]);

  useEffect(() => {
    if (!detailsQuery.data) return;
    onAddressSelected(detailsQuery.data);
  }, [detailsQuery.data, onAddressSelected]);

  return (
    <div>
      <label htmlFor="customer-address-search" className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
        {t("addressSearchLabel")}
      </label>
      <input
        id="customer-address-search"
        type="search"
        value={searchValue}
        onChange={(event) => {
          setSearchValue(event.target.value);
          setIsDropdownOpen(true);
        }}
        onFocus={() => setIsDropdownOpen(true)}
        placeholder={t("addressSearchPlaceholder")}
        {...AUTOFILL_IGNORE_ATTRS}
        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-teal-400"
      />
      {searchQuery.isFetching ? (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("addressSearching")}</p>
      ) : null}
      {detailsQuery.isFetching ? (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("addressLoadingDetails")}</p>
      ) : null}
      {isDropdownOpen && searchValue.trim().length >= 2 && addressOptions.length > 0 ? (
        <div className="mt-2 max-h-36 overflow-y-auto rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
          {addressOptions.map((option) => (
            <button
              key={option.placeId}
              type="button"
              onClick={() => {
                setSelectedPlaceId(option.placeId);
                setSearchValue(option.name);
                setIsDropdownOpen(false);
              }}
              className="block w-full border-b border-gray-100 px-3 py-2 text-left text-sm text-gray-800 transition-colors hover:bg-slate-50 last:border-b-0 dark:border-gray-800 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              {option.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
