"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";

import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import type {
  CatalogItemCategory,
  CatalogLaborClassificationCategory,
  CatalogLaborClassificationSubCategory,
  CatalogLaborClassificationSubSubCategory,
} from "@/features/catalog/lib/catalog-api-types";

import type { LaborCreateFormValues } from "@/features/catalog/lib/labor-create-schema";

interface LaborCreateCategoryPickerProps {
  companyId: string | null;
  shopId: string | null;
  disabled: boolean;
}

function buildCategoryValue(
  category: CatalogLaborClassificationCategory,
  subCategory?: CatalogLaborClassificationSubCategory,
  laborType?: CatalogLaborClassificationSubSubCategory
): CatalogItemCategory {
  const categoryName = category.categoryName ?? "";
  const subCategoryName = subCategory?.subCategoryName;
  const laborTypeName = laborType?.subSubCategoryName;
  const displayName = [categoryName, subCategoryName, laborTypeName].filter(Boolean).join("/");

  return {
    _id: laborType?._id ?? subCategory?._id ?? category._id,
    name: displayName || categoryName,
    categoryId: category.categoryId,
    categoryName,
    subCategoryId: subCategory?.subCategoryId,
    subCategoryName,
  };
}

export function LaborCreateCategoryPicker({
  companyId,
  shopId,
  disabled,
}: LaborCreateCategoryPickerProps) {
  const t = useTranslations("catalog");
  const form = useFormContext<LaborCreateFormValues>();
  const ready = companyId != null && shopId != null;

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 300).trim();
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState("");
  const [selectedLaborTypeId, setSelectedLaborTypeId] = useState("");

  const categoriesQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const subCategoriesQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const laborTypesQuery = { data: undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const categories = useMemo(
    () => categoriesQuery.data?.categories ?? [],
    [categoriesQuery.data?.categories]
  );
  const subCategories = useMemo(
    () => subCategoriesQuery.data?.subCategories ?? [],
    [subCategoriesQuery.data?.subCategories]
  );
  const laborTypes = useMemo(
    () => laborTypesQuery.data?.subSubCategories ?? [],
    [laborTypesQuery.data?.subSubCategories]
  );

  const selectedCategory = useMemo(
    () => categories.find((entry) => entry.categoryId === selectedCategoryId),
    [categories, selectedCategoryId]
  );
  const selectedSubCategory = useMemo(
    () => subCategories.find((entry) => entry.subCategoryId === selectedSubCategoryId),
    [selectedSubCategoryId, subCategories]
  );

  function handleCategoryChange(categoryId: string) {
    setSelectedCategoryId(categoryId);
    setSelectedSubCategoryId("");
    setSelectedLaborTypeId("");
    const category = categories.find((entry) => entry.categoryId === categoryId);
    form.setValue("category", category ? buildCategoryValue(category) : undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function handleSubCategoryChange(subCategoryId: string) {
    setSelectedSubCategoryId(subCategoryId);
    setSelectedLaborTypeId("");
    if (!selectedCategory) {
      form.setValue("category", undefined, { shouldDirty: true, shouldValidate: true });
      return;
    }

    const subCategory = subCategories.find((entry) => entry.subCategoryId === subCategoryId);
    form.setValue(
      "category",
      subCategory ? buildCategoryValue(selectedCategory, subCategory) : buildCategoryValue(selectedCategory),
      { shouldDirty: true, shouldValidate: true }
    );
  }

  function handleLaborTypeChange(laborTypeId: string) {
    setSelectedLaborTypeId(laborTypeId);
    if (!selectedCategory || !selectedSubCategory) return;
    const laborType = laborTypes.find((entry) => entry.subSubCategoryId === laborTypeId);
    form.setValue("category", buildCategoryValue(selectedCategory, selectedSubCategory, laborType), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {t("laborCreateCategorySection")}
      </h3>

      <div className="space-y-1">
        <label
          htmlFor="labor-create-category-search"
          className="text-xs font-medium text-gray-700 dark:text-gray-200"
        >
          {t("laborCreateCategorySearchLabel")}
        </label>
        <input
          id="labor-create-category-search"
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          disabled={disabled || !ready}
          placeholder={t("laborCreateCategorySearchPlaceholder")}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="labor-create-standard-category"
          className="text-xs font-medium text-gray-700 dark:text-gray-200"
        >
          {t("laborCreateStdCategoryLabel")}
        </label>
        <select
          id="labor-create-standard-category"
          disabled={disabled || !ready || categoriesQuery.isFetching}
          value={selectedCategoryId}
          onChange={(event) => handleCategoryChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100"
        >
          <option value="">{t("laborCreateStdCategoryPlaceholder")}</option>
          {categories.map((category) => (
            <option key={category._id} value={category.categoryId}>
              {category.categoryName}
            </option>
          ))}
        </select>
      </div>

      {debouncedSearchTerm.length > 0 && categories.length === 0 ? (
        <p className="text-xs text-gray-500 dark:text-gray-400">{t("laborCreateCategoryNoResults")}</p>
      ) : null}

      {selectedCategoryId ? (
        <div className="space-y-1">
          <label
            htmlFor="labor-create-standard-subcategory"
            className="text-xs font-medium text-gray-700 dark:text-gray-200"
          >
            {t("laborCreateStdSubCategoryLabel")}
          </label>
          <select
            id="labor-create-standard-subcategory"
            disabled={disabled || subCategoriesQuery.isFetching}
            value={selectedSubCategoryId}
            onChange={(event) => handleSubCategoryChange(event.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100"
          >
            <option value="">{t("laborCreateStdSubCategoryPlaceholder")}</option>
            {subCategories.map((subCategory) => (
              <option key={subCategory._id} value={subCategory.subCategoryId}>
                {subCategory.subCategoryName}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {selectedCategoryId && selectedSubCategoryId && laborTypes.length > 0 ? (
        <div className="space-y-1">
          <label
            htmlFor="labor-create-standard-labor-type"
            className="text-xs font-medium text-gray-700 dark:text-gray-200"
          >
            {t("laborCreateStdLaborTypeLabel")}
          </label>
          <select
            id="labor-create-standard-labor-type"
            disabled={disabled || laborTypesQuery.isFetching}
            value={selectedLaborTypeId}
            onChange={(event) => handleLaborTypeChange(event.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-950 dark:text-gray-100"
          >
            <option value="">{t("laborCreateStdLaborTypePlaceholder")}</option>
            {laborTypes.map((laborType) => (
              <option key={laborType._id} value={laborType.subSubCategoryId}>
                {laborType.subSubCategoryName}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </section>
  );
}
