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

import type { PartCreateFormValues } from "@/features/catalog/lib/part-create-schema";

interface PartCreateCategoryPickerProps {
  companyId: string | null;
  shopId: string | null;
  disabled: boolean;
}

function buildCategoryValue(
  category: CatalogLaborClassificationCategory,
  subCategory?: CatalogLaborClassificationSubCategory,
  partType?: CatalogLaborClassificationSubSubCategory
): CatalogItemCategory {
  const categoryName = category.categoryName ?? "";
  const subCategoryName = subCategory?.subCategoryName;
  const partTypeName = partType?.subSubCategoryName;
  const displayName = [categoryName, subCategoryName, partTypeName].filter(Boolean).join(" > ");

  return {
    _id: partType?._id ?? subCategory?._id ?? category._id,
    name: displayName || categoryName,
    categoryId: category.categoryId,
    categoryName,
    subCategoryId: subCategory?.subCategoryId,
    subCategoryName,
    subSubCategoryId: partType?.subSubCategoryId,
    subSubCategoryName: partType?.subSubCategoryName,
  };
}

export function PartCreateCategoryPicker({
  companyId,
  shopId,
  disabled,
}: PartCreateCategoryPickerProps) {
  const t = useTranslations("catalog");
  const form = useFormContext<PartCreateFormValues>();
  const ready = companyId != null && shopId != null;

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 300).trim();
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState("");
  const [selectedPartTypeId, setSelectedPartTypeId] = useState("");

  const categoriesQuery = { data: undefined as { categories?: CatalogLaborClassificationCategory[]; subCategories?: CatalogLaborClassificationSubCategory[]; subSubCategories?: CatalogLaborClassificationSubSubCategory[] } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const subCategoriesQuery = { data: undefined as { categories?: CatalogLaborClassificationCategory[]; subCategories?: CatalogLaborClassificationSubCategory[]; subSubCategories?: CatalogLaborClassificationSubSubCategory[] } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const partTypesQuery = { data: undefined as { categories?: CatalogLaborClassificationCategory[]; subCategories?: CatalogLaborClassificationSubCategory[]; subSubCategories?: CatalogLaborClassificationSubSubCategory[] } | undefined, isLoading: false, isFetching: false, isError: false, error: null, refetch: async () => ({ data: undefined }) };

  const categories = useMemo(
    () => categoriesQuery.data?.categories ?? [],
    [categoriesQuery.data?.categories]
  );
  const subCategories = useMemo(
    () => subCategoriesQuery.data?.subCategories ?? [],
    [subCategoriesQuery.data?.subCategories]
  );
  const partTypes = useMemo(
    () => partTypesQuery.data?.subSubCategories ?? [],
    [partTypesQuery.data?.subSubCategories]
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
    setSelectedPartTypeId("");
    const category = categories.find((entry) => entry.categoryId === categoryId);
    form.setValue("category", category ? buildCategoryValue(category) : undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("salesCode", category?.salesCode ? { title: category.salesCode } : {}, {
      shouldDirty: true,
    });
  }

  function handleSubCategoryChange(subCategoryId: string) {
    setSelectedSubCategoryId(subCategoryId);
    setSelectedPartTypeId("");
    if (!selectedCategory) {
      form.setValue("category", undefined, { shouldDirty: true, shouldValidate: true });
      form.setValue("salesCode", {}, { shouldDirty: true });
      return;
    }

    const subCategory = subCategories.find((entry) => entry.subCategoryId === subCategoryId);
    form.setValue(
      "category",
      subCategory ? buildCategoryValue(selectedCategory, subCategory) : buildCategoryValue(selectedCategory),
      { shouldDirty: true, shouldValidate: true }
    );
    form.setValue("salesCode", subCategory?.salesCode ? { title: subCategory.salesCode } : {}, {
      shouldDirty: true,
    });
  }

  function handlePartTypeChange(partTypeId: string) {
    setSelectedPartTypeId(partTypeId);
    if (!selectedCategory || !selectedSubCategory) return;
    const partType = partTypes.find((entry) => entry.subSubCategoryId === partTypeId);
    form.setValue("category", buildCategoryValue(selectedCategory, selectedSubCategory, partType), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {t("partCreateCategorySection")}
      </h3>

      <div className="space-y-1">
        <label
          htmlFor="part-create-category-search"
          className="text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          {t("partCreateCategorySearchLabel")}
        </label>
        <input
          id="part-create-category-search"
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          disabled={disabled || !ready}
          placeholder={t("partCreateCategorySearchPlaceholder")}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="part-create-standard-category"
          className="text-xs font-medium text-slate-700 dark:text-slate-200"
        >
          {t("partCreateStdCategoryLabel")}
        </label>
        <select
          id="part-create-standard-category"
          disabled={disabled || !ready || categoriesQuery.isFetching}
          value={selectedCategoryId}
          onChange={(event) => handleCategoryChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
        >
          <option value="">{t("partCreateStdCategoryPlaceholder")}</option>
          {categories.map((category) => (
            <option key={category._id} value={category.categoryId}>
              {category.categoryName}
            </option>
          ))}
        </select>
      </div>

      {debouncedSearchTerm.length > 0 && categories.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{t("partCreateCategoryNoResults")}</p>
      ) : null}

      {selectedCategoryId ? (
        <div className="space-y-1">
          <label
            htmlFor="part-create-standard-subcategory"
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {t("partCreateStdSubCategoryLabel")}
          </label>
          <select
            id="part-create-standard-subcategory"
            disabled={disabled || subCategoriesQuery.isFetching}
            value={selectedSubCategoryId}
            onChange={(event) => handleSubCategoryChange(event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
          >
            <option value="">{t("partCreateStdSubCategoryPlaceholder")}</option>
            {subCategories.map((subCategory) => (
              <option key={subCategory._id} value={subCategory.subCategoryId}>
                {subCategory.subCategoryName}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {selectedCategoryId && selectedSubCategoryId && partTypes.length > 0 ? (
        <div className="space-y-1">
          <label
            htmlFor="part-create-standard-part-type"
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {t("partCreateStdPartTypeLabel")}
          </label>
          <select
            id="part-create-standard-part-type"
            disabled={disabled || partTypesQuery.isFetching}
            value={selectedPartTypeId}
            onChange={(event) => handlePartTypeChange(event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-navy-600 dark:bg-navy-950 dark:text-slate-100"
          >
            <option value="">{t("partCreateStdPartTypePlaceholder")}</option>
            {partTypes.map((partType) => (
              <option key={partType._id} value={partType.subSubCategoryId}>
                {partType.subSubCategoryName}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </section>
  );
}

